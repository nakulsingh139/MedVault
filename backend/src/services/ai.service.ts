import config from '../config';
import { logger } from '../utils/logger';
import { query } from '../config/database';
import { decrypt } from '../utils/encryption';
import { AppError } from '../middleware/errorHandler';

interface AIProvider {
  chat(messages: { role: string; content: string }[]): Promise<string>;
}

class OpenAIProvider implements AIProvider {
  async chat(messages: { role: string; content: string }[]): Promise<string> {
    const response = await fetch(`${config.ai.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.ai.openaiKey}`,
      },
      body: JSON.stringify({
        model: config.ai.model || 'gpt-4o-mini',
        messages,
        max_tokens: 1000,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('OpenAI API error', { status: response.status, error });
      throw new Error('AI service temporarily unavailable');
    }

    const data = await response.json() as any;
    return data.choices?.[0]?.message?.content || 'No response generated';
  }
}

class AnthropicProvider implements AIProvider {
  async chat(messages: { role: string; content: string }[]): Promise<string> {
    const systemMsg = messages.find((m) => m.role === 'system');
    const userMessages = messages.filter((m) => m.role !== 'system');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.ai.anthropicKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.ai.model || 'claude-haiku-5-5',
        max_tokens: 1000,
        system: systemMsg?.content || '',
        messages: userMessages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Anthropic API error', { status: response.status, error });
      throw new Error('AI service temporarily unavailable');
    }

    const data = await response.json() as any;
    return data.content?.[0]?.text || 'No response generated';
  }
}

class MockAIProvider implements AIProvider {
  async chat(messages: { role: string; content: string }[]): Promise<string> {
    const lastMessage = messages[messages.length - 1]?.content || '';
    return `[AI Mock Response] Based on your input: "${lastMessage.substring(0, 100)}..." — This is a placeholder. Configure OPENAI_API_KEY or ANTHROPIC_API_KEY in .env for real AI responses.`;
  }
}

function getProvider(): AIProvider {
  if (config.ai.provider === 'openai' && config.ai.openaiKey) {
    return new OpenAIProvider();
  }
  if (config.ai.provider === 'anthropic' && config.ai.anthropicKey) {
    return new AnthropicProvider();
  }
  logger.warn('No AI API key configured. Using mock provider.');
  return new MockAIProvider();
}

export class AIService {
  private isConfigured(): boolean {
    return !!(config.ai.openaiKey || config.ai.anthropicKey);
  }

  async checkConsent(userId: number): Promise<boolean> {
    const result = await query('SELECT ai_consent FROM users WHERE id = $1', [userId]);
    return result.rows[0]?.ai_consent || false;
  }

  async summarizeReport(userId: number, reportText: string): Promise<string> {
    const hasConsent = await this.checkConsent(userId);
    if (!hasConsent) {
      throw new AppError('AI consent required. Enable it in Settings.', 403);
    }

    const provider = getProvider();
    const prompt = `You are a medical report summarizer. Summarize the following medical report in plain language that a patient can understand. Highlight any abnormal values. Always end with: "⚠️ DISCLAIMER: This AI summary is informational only and is NOT medical advice. Consult your doctor for interpretation."

Report text:
${reportText.substring(0, 4000)}`;

    return provider.chat([
      { role: 'system', content: 'You are a helpful medical information assistant. You summarize reports clearly and always include disclaimers.' },
      { role: 'user', content: prompt },
    ]);
  }

  async autoFillProfile(userId: number, documentText: string) {
    const hasConsent = await this.checkConsent(userId);
    if (!hasConsent) {
      throw new AppError('AI consent required. Enable it in Settings.', 403);
    }

    const provider = getProvider();
    const prompt = `From the following medical document, extract and return a JSON object with these fields:
- medications: array of medication names with dosages
- conditions: array of medical conditions mentioned
- allergies: array of allergies mentioned

Only include items clearly stated in the document. Return valid JSON only, no markdown.

Document:
${documentText.substring(0, 3000)}`;

    const response = await provider.chat([
      { role: 'system', content: 'You extract structured medical data from documents. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ]);

    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    } catch {
      return {
        medications: [],
        conditions: [],
        allergies: [],
        raw_response: response,
        parse_error: true,
      };
    }
  }

  async checkDrugAllergyConflict(
    userId: number,
    newMedication: string,
    existingMedications: string[],
    allergies: string[]
  ) {
    // Local rules fallback (always runs)
    const localWarnings: string[] = [];

    const allergyLower = allergies.map((a) => a.toLowerCase());
    const medLower = newMedication.toLowerCase();

    for (const allergy of allergyLower) {
      if (medLower.includes(allergy) || allergy.includes(medLower)) {
        localWarnings.push(`⚠️ "${newMedication}" may conflict with your listed allergy: "${allergy}"`);
      }
    }

    // Common drug-allergy rules
    const commonRules: Record<string, string[]> = {
      'penicillin': ['amoxicillin', 'ampicillin', 'augmentin', 'amox'],
      'sulfa': ['sulfamethoxazole', 'bactrim', 'sulfasalazine'],
      'aspirin': ['ibuprofen', 'naproxen', 'nsaid'],
      'latex': ['latex'],
      'peanut': ['arachis'],
    };

    for (const [allergyKey, relatedDrugs] of Object.entries(commonRules)) {
      if (allergyLower.some((a) => a.includes(allergyKey))) {
        if (relatedDrugs.some((drug) => medLower.includes(drug))) {
          localWarnings.push(`⚠️ "${newMedication}" belongs to a drug class related to your "${allergyKey}" allergy`);
        }
      }
    }

    // AI-enhanced check (if configured and consented)
    let aiWarnings: string[] = [];
    const hasConsent = await this.checkConsent(userId);

    if (hasConsent && this.isConfigured()) {
      try {
        const provider = getProvider();
        const prompt = `Check if the medication "${newMedication}" has any known interactions or conflicts with:
- Allergies: ${allergies.join(', ') || 'none'}
- Current medications: ${existingMedications.join(', ') || 'none'}

Return a JSON array of warning strings. If no conflicts, return an empty array []. Return only valid JSON.`;

        const response = await provider.chat([
          { role: 'system', content: 'You are a drug interaction checker. Be conservative — flag potential risks. Return only JSON arrays.' },
          { role: 'user', content: prompt },
        ]);

        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        aiWarnings = JSON.parse(cleaned);
      } catch (err) {
        logger.warn('AI drug check failed, using local rules only', { err });
      }
    }

    const allWarnings = [...localWarnings, ...aiWarnings];

    return {
      has_conflict: allWarnings.length > 0,
      warnings: allWarnings,
      disclaimer: '⚠️ This check is informational only. Always consult your doctor or pharmacist about drug interactions.',
    };
  }

  async translateEmergencyCard(data: Record<string, unknown>, targetLang: string): Promise<string> {
    const provider = getProvider();
    const prompt = `Translate the following emergency medical information into ${targetLang}. Keep medical terms accurate. Maintain the same structure. Return the translated text only.

${JSON.stringify(data, null, 2)}`;

    return provider.chat([
      { role: 'system', content: 'You are a medical translator. Translate accurately, preserving medical terminology.' },
      { role: 'user', content: prompt },
    ]);
  }

  async chatWithRecords(userId: number, message: string) {
    const hasConsent = await this.checkConsent(userId);
    if (!hasConsent) {
      throw new AppError('AI consent required. Enable it in Settings.', 403);
    }

    // Get user's profile data for grounding
    const profileResult = await query(
      `SELECT mp.blood_group, mp.allergies_encrypted, mp.medical_conditions_encrypted,
              mp.current_medications_encrypted, mp.notes_encrypted, mp.organ_donor,
              u.full_name, u.date_of_birth
       FROM medical_profiles mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.user_id = $1`,
      [userId]
    );

    let contextInfo = 'No profile data available.';
    if (profileResult.rows.length > 0) {
      const row = profileResult.rows[0];
      const safeDecrypt = (enc: string | null): string => {
        if (!enc) return '';
        try { return decrypt(enc); } catch { return ''; }
      };

      contextInfo = `
Patient: ${row.full_name}
Blood Group: ${row.blood_group || 'Not set'}
Allergies: ${safeDecrypt(row.allergies_encrypted)}
Conditions: ${safeDecrypt(row.medical_conditions_encrypted)}
Medications: ${safeDecrypt(row.current_medications_encrypted)}
Notes: ${safeDecrypt(row.notes_encrypted)}
Organ Donor: ${row.organ_donor ? 'Yes' : 'No'}
      `;
    }

    const provider = getProvider();
    const systemPrompt = `You are MedVault Health Assistant. You help patients understand their OWN medical records.

STRICT RULES:
1. ONLY answer questions about the patient's own records provided below.
2. NEVER provide medical diagnoses.
3. NEVER recommend specific treatments or medications.
4. ALWAYS include a disclaimer that you are an AI and they should consult their doctor.
5. If asked about something not in their records, say you don't have that information.
6. Be empathetic and clear.

Patient's records:
${contextInfo}`;

    const response = await provider.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ]);

    return {
      response,
      disclaimer: '⚠️ This AI assistant provides informational responses based on your records only. It is NOT a substitute for professional medical advice, diagnosis, or treatment.',
    };
  }
}

export const aiService = new AIService();
