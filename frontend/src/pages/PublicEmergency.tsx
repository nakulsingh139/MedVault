import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { emergencyApi, EmergencyData } from '../services/emergency.api';
import { APP_NAME } from '../utils/constants';

export default function PublicEmergency() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<EmergencyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  useEffect(() => {
    const fetchEmergency = async () => {
      if (!token) {
        setError('Invalid QR code');
        setIsLoading(false);
        return;
      }

      try {
        const res = await emergencyApi.getByToken(token);
        setData(res.data.data);
      } catch {
        setError('This QR code is invalid, expired, or deactivated.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchEmergency();
  }, [token]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-red-600 flex items-center justify-center p-4">
        <div className="text-center text-white">
          <div className="animate-spin w-16 h-16 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4" />
          <p className="text-2xl font-bold">Loading Emergency Data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <span className="text-7xl block mb-4">⚠️</span>
          <h1 className="text-3xl font-bold text-white mb-3">Unable to Access Records</h1>
          <p className="text-gray-400 text-lg">{error || 'Not found'}</p>
          <p className="text-gray-500 mt-4 text-sm">
            This QR code may be invalid, expired, or deactivated by the owner.
          </p>
        </div>
      </div>
    );
  }

  // Labels for multilingual support (basic)
  const labels = {
    en: {
      emergency: '🚨 EMERGENCY MEDICAL INFORMATION',
      name: 'Name',
      age: 'Age',
      blood: 'Blood Group',
      allergies: 'Allergies',
      conditions: 'Medical Conditions',
      medications: 'Current Medications',
      organDonor: 'Organ Donor',
      yes: 'Yes',
      no: 'No',
      none: 'None reported',
      emergencyContacts: '📞 EMERGENCY CONTACTS',
      call: 'CALL NOW',
      primary: 'PRIMARY',
      poweredBy: `Powered by ${APP_NAME}`,
      disclaimer: 'This information is provided by the patient. Verify with medical professionals.',
      langToggle: 'हिंदी में देखें',
    },
    hi: {
      emergency: '🚨 आपातकालीन चिकित्सा जानकारी',
      name: 'नाम',
      age: 'आयु',
      blood: 'रक्त समूह',
      allergies: 'एलर्जी',
      conditions: 'चिकित्सा स्थितियां',
      medications: 'वर्तमान दवाइयां',
      organDonor: 'अंग दाता',
      yes: 'हाँ',
      no: 'नहीं',
      none: 'कोई नहीं',
      emergencyContacts: '📞 आपातकालीन संपर्क',
      call: 'अभी कॉल करें',
      primary: 'प्राथमिक',
      poweredBy: `${APP_NAME} द्वारा संचालित`,
      disclaimer: 'यह जानकारी रोगी द्वारा प्रदान की गई है। चिकित्सा पेशेवरों से सत्यापित करें।',
      langToggle: 'View in English',
    },
  };

  const t = labels[lang];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-red-600 px-4 py-4 text-center sticky top-0 z-10">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-wide">
          {t.emergency}
        </h1>
        <button
          onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
          className="mt-1 text-sm text-red-200 underline hover:text-white"
        >
          {t.langToggle}
        </button>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Patient Name & Blood Group — BIG and prominent */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-center mb-2">
            {data.full_name}
          </h2>
          {data.age && (
            <p className="text-center text-gray-400 text-lg">{data.age} years</p>
          )}
          {data.blood_group && (
            <div className="mt-4 flex justify-center">
              <div className="bg-red-700 rounded-xl px-8 py-4 text-center">
                <p className="text-sm text-red-200 uppercase tracking-wider">{t.blood}</p>
                <p className="text-5xl font-black text-white mt-1">{data.blood_group}</p>
              </div>
            </div>
          )}
          {data.organ_donor && (
            <div className="mt-3 text-center">
              <span className="bg-green-700 text-green-100 px-3 py-1 rounded-full text-sm font-bold">
                ✅ {t.organDonor}: {t.yes}
              </span>
            </div>
          )}
        </div>

        {/* Allergies — CRITICAL, red highlight */}
        <div className="bg-red-950 border-2 border-red-600 rounded-2xl p-5">
          <h3 className="text-lg font-bold text-red-300 mb-3">⚠️ {t.allergies}</h3>
          {data.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.allergies.map((allergy, i) => (
                <span
                  key={i}
                  className="bg-red-700 text-white px-4 py-2 rounded-lg text-lg font-bold"
                >
                  {allergy}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-red-300 text-lg">{t.none}</p>
          )}
        </div>

        {/* Medical Conditions */}
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <h3 className="text-lg font-bold text-yellow-300 mb-3">🏥 {t.conditions}</h3>
          {data.medical_conditions.length > 0 ? (
            <ul className="space-y-2">
              {data.medical_conditions.map((condition, i) => (
                <li key={i} className="text-lg text-gray-200 flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full flex-shrink-0" />
                  {condition}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-lg">{t.none}</p>
          )}
        </div>

        {/* Current Medications */}
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <h3 className="text-lg font-bold text-blue-300 mb-3">💊 {t.medications}</h3>
          {data.current_medications.length > 0 ? (
            <ul className="space-y-2">
              {data.current_medications.map((med, i) => (
                <li key={i} className="text-lg text-gray-200 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0" />
                  {med}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-lg">{t.none}</p>
          )}
        </div>

        {/* Emergency Contacts — BIG call buttons */}
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <h3 className="text-lg font-bold text-green-300 mb-4">{t.emergencyContacts}</h3>
          {data.emergency_contacts.length > 0 ? (
            <div className="space-y-3">
              {data.emergency_contacts.map((contact, i) => (
                <div key={i} className="bg-gray-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-lg font-bold text-white">{contact.name}</p>
                      <p className="text-sm text-gray-400">
                        {contact.relationship}
                        {contact.is_primary && (
                          <span className="ml-2 bg-green-700 text-green-100 px-2 py-0.5 rounded text-xs font-bold">
                            {t.primary}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="block w-full bg-green-600 hover:bg-green-500 text-white text-center
                      py-4 rounded-xl text-xl font-extrabold transition-colors"
                  >
                    📞 {t.call}: {contact.phone}
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-lg">{t.none}</p>
          )}
        </div>

        {/* Disclaimer */}
        <div className="text-center py-4">
          <p className="text-xs text-gray-500">{t.disclaimer}</p>
          <p className="text-xs text-gray-600 mt-2">{t.poweredBy}</p>
        </div>
      </div>
    </div>
  );
}
