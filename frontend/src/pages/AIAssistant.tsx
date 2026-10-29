import { useState, useRef, useEffect } from 'react';
import { aiApi } from '../services/ai.api';
import { profileApi } from '../services/profile.api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import FileUpload from '../components/ui/FileUpload';
import Badge from '../components/ui/Badge';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistant() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'chat' | 'summarize' | 'drugcheck'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! I\'m your MedVault Health Assistant. I can answer questions about your medical records. What would you like to know?',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [summaryResult, setSummaryResult] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [drugResult, setDrugResult] = useState<{ has_conflict: boolean; warnings: string[]; disclaimer: string } | null>(null);
  const [drugInput, setDrugInput] = useState('');
  const [isDrugChecking, setIsDrugChecking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleChat = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    if (!user?.ai_consent) {
      addToast('warning', 'Please enable AI consent in Settings first');
      return;
    }

    const userMsg = chatInput.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await aiApi.chat(userMsg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.data.response + '\n\n' + res.data.data.disclaimer },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSummarize = async (file: File) => {
    if (!user?.ai_consent) {
      addToast('warning', 'Please enable AI consent in Settings first');
      return;
    }

    setIsSummarizing(true);
    setSummaryResult('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await aiApi.summarize(formData);
      setSummaryResult(res.data.data.summary);
    } catch {
      addToast('error', 'Failed to summarize report');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleDrugCheck = async () => {
    if (!drugInput.trim()) return;
    setIsDrugChecking(true);
    try {
      let allergies: string[] = [];
      let medications: string[] = [];
      try {
        const prof = await profileApi.get();
        allergies = prof.data.data.allergies || [];
        medications = prof.data.data.current_medications || [];
      } catch {
        // continue with an empty profile
      }
      const res = await aiApi.drugCheck({
        medication: drugInput,
        existing_medications: medications,
        allergies,
      });
      setDrugResult(res.data.data);
    } catch {
      addToast('error', 'Drug check failed');
    } finally {
      setIsDrugChecking(false);
    }
  };

  const tabs = [
    { key: 'chat' as const, label: '💬 Chat', desc: 'Ask about your records' },
    { key: 'summarize' as const, label: '📄 Summarize', desc: 'Upload a report' },
    { key: 'drugcheck' as const, label: '💊 Drug Check', desc: 'Check interactions' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Health Assistant</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          AI-powered tools to help you understand your medical data
          {!user?.ai_consent && (
            <Badge variant="warning" size="md">
              ⚠️ AI consent required — enable in Settings
            </Badge>
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${activeTab === tab.key
                ? 'border-teal-600 text-teal-600 dark:text-teal-400'
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <Card noPadding>
          <div className="h-[500px] flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap
                      ${msg.role === 'user'
                        ? 'bg-teal-600 text-white rounded-br-md'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md'
                      }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 rounded-bl-md">
                    <div className="flex gap-1">
                      <span className="animate-bounce text-gray-400">.</span>
                      <span className="animate-bounce text-gray-400" style={{ animationDelay: '0.1s' }}>.</span>
                      <span className="animate-bounce text-gray-400" style={{ animationDelay: '0.2s' }}>.</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                placeholder="Ask about your medical records..."
                className="input-field flex-1"
                disabled={isChatLoading}
              />
              <Button onClick={handleChat} isLoading={isChatLoading} disabled={!chatInput.trim()}>
                Send
              </Button>
            </div>
          </div>
          <p className="text-xs text-gray-400 px-4 pb-3">
            ⚠️ This AI assistant is informational only. It does NOT provide medical diagnoses or treatment advice.
            Always consult your doctor.
          </p>
        </Card>
      )}

      {/* Summarize Tab */}
      {activeTab === 'summarize' && (
        <Card title="AI Report Summarizer">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Upload a medical report (PDF or image) and get a plain-language summary.
          </p>
          <FileUpload
            onFileSelect={handleSummarize}
            accept=".pdf,.jpg,.jpeg,.png"
            label="Upload medical report"
          />
          {isSummarizing && (
            <div className="mt-4 text-center text-gray-500">
              <div className="animate-spin w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full mx-auto mb-2" />
              Analyzing report...
            </div>
          )}
          {summaryResult && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Summary</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{summaryResult}</p>
            </div>
          )}
        </Card>
      )}

      {/* Drug Check Tab */}
      {activeTab === 'drugcheck' && (
        <Card title="Drug-Allergy Conflict Checker">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Enter a medication name to check for potential conflicts with your allergies and current medications.
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Amoxicillin 500mg"
              value={drugInput}
              onChange={(e) => setDrugInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleDrugCheck()}
            />
            <Button onClick={handleDrugCheck} isLoading={isDrugChecking} disabled={!drugInput.trim()}>
              Check
            </Button>
          </div>
          {drugResult && (
            <div className={`mt-4 p-4 rounded-lg ${drugResult.has_conflict ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'}`}>
              {drugResult.has_conflict ? (
                <>
                  <h4 className="font-bold text-red-700 dark:text-red-400 mb-2">⚠️ Potential Conflicts Found</h4>
                  <ul className="space-y-1">
                    {drugResult.warnings.map((w, i) => (
                      <li key={i} className="text-sm text-red-600 dark:text-red-300">{w}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-green-700 dark:text-green-400 font-medium">✅ No known conflicts detected</p>
              )}
              <p className="text-xs text-gray-500 mt-3">{drugResult.disclaimer}</p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
