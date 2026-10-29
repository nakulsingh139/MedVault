import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { emergencyApi, EmergencyData } from '../services/emergency.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function DoctorScanner() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [emergencyData, setEmergencyData] = useState<EmergencyData | null>(null);
  const [manualToken, setManualToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrRef = useRef<unknown>(null);

  const startScanner = async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('qr-reader');
      html5QrRef.current = scanner;
      setScanning(true);

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          // Extract token from URL
          const match = decodedText.match(/\/emergency\/([a-f0-9]+)/);
          const token = match ? match[1] : decodedText;
          fetchEmergencyData(token);
          scanner.stop().catch(() => {});
          setScanning(false);
        },
        () => {} // Ignore scan errors
      );
    } catch {
      addToast('error', 'Camera access denied or not available. Use manual entry.');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    try {
      if (html5QrRef.current) {
        await (html5QrRef.current as { stop: () => Promise<void> }).stop();
      }
    } catch {
      // Ignore
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const fetchEmergencyData = async (token: string) => {
    setIsLoading(true);
    try {
      const res = await emergencyApi.getByToken(token);
      setEmergencyData(res.data.data);
      addToast('success', 'Emergency data loaded');
    } catch {
      addToast('error', 'Invalid or expired QR code');
      setEmergencyData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = () => {
    if (!manualToken.trim()) return;
    fetchEmergencyData(manualToken.trim());
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QR Scanner</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Scan a patient's MedVault QR code to view emergency medical information
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Scanner */}
        <Card title="Scan QR Code">
          {!scanning ? (
            <div className="space-y-4">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-xl h-64 flex items-center justify-center">
                <span className="text-6xl">📷</span>
              </div>
              <Button onClick={startScanner} className="w-full">
                📷 Start Camera Scanner
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white dark:bg-gray-900 px-3 text-sm text-gray-500">or enter manually</span>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste QR token or URL"
                  className="input-field flex-1 font-mono text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                />
                <Button onClick={handleManualSubmit} isLoading={isLoading} disabled={!manualToken.trim()}>
                  Look Up
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div id="qr-reader" ref={scannerRef} className="rounded-xl overflow-hidden" />
              <Button variant="danger" onClick={stopScanner} className="w-full">
                ⏹ Stop Scanner
              </Button>
            </div>
          )}
        </Card>

        {/* Results */}
        <Card title="Patient Data">
          {!emergencyData ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <span className="text-5xl block mb-4">🔍</span>
              <p>Scan a QR code to see patient emergency data</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{emergencyData.full_name}</h3>
                {emergencyData.age && <p className="text-gray-500">{emergencyData.age} years</p>}
                {emergencyData.blood_group && (
                  <Badge variant="danger" size="md">{emergencyData.blood_group}</Badge>
                )}
              </div>

              {emergencyData.allergies.length > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                  <h4 className="font-bold text-red-700 dark:text-red-400 mb-2">⚠️ Allergies</h4>
                  <div className="flex flex-wrap gap-1">
                    {emergencyData.allergies.map((a, i) => (
                      <Badge key={i} variant="danger">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {emergencyData.medical_conditions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Conditions</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc pl-4">
                    {emergencyData.medical_conditions.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              )}

              {emergencyData.current_medications.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Medications</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc pl-4">
                    {emergencyData.current_medications.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              )}

              {emergencyData.emergency_contacts.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Emergency Contacts</h4>
                  {emergencyData.emergency_contacts.map((c, i) => (
                    <a
                      key={i}
                      href={`tel:${c.phone}`}
                      className="block bg-green-50 dark:bg-green-900/20 rounded-lg p-3 mb-2 hover:bg-green-100 transition-colors"
                    >
                      <span className="font-medium text-green-800 dark:text-green-300">📞 {c.name}</span>
                      <span className="text-sm text-green-600 dark:text-green-400 ml-2">({c.relationship})</span>
                    </a>
                  ))}
                </div>
              )}

              <Button variant="secondary" onClick={() => setEmergencyData(null)} className="w-full">
                Clear & Scan Another
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
