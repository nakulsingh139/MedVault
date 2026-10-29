import { useState, useEffect } from 'react';
import { qrApi, QRData } from '../services/qr.api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function MyQR() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [qr, setQr] = useState<QRData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [showRegenConfirm, setShowRegenConfirm] = useState(false);

  const loadQR = async () => {
    try {
      const res = await qrApi.get();
      setQr(res.data.data);
    } catch {
      addToast('error', 'Failed to load QR code');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQR();
  }, []);

  const handleDownload = async () => {
    try {
      const res = await qrApi.download();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `MedVault_QR_${user?.full_name?.replace(/\s+/g, '_') || 'User'}.png`;
      link.click();
      window.URL.revokeObjectURL(url);
      addToast('success', 'QR code downloaded');
    } catch {
      addToast('error', 'Failed to download QR');
    }
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const res = await qrApi.regenerate();
      setQr(res.data.data);
      setShowRegenConfirm(false);
      addToast('success', 'QR code regenerated. Old QR is now invalid.');
    } catch {
      addToast('error', 'Failed to regenerate QR');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleToggle = async () => {
    if (!qr) return;
    setIsToggling(true);
    try {
      const newState = !qr.is_active;
      const res = await qrApi.toggle(newState);
      setQr({ ...qr, ...res.data.data });
      addToast('success', `QR code ${newState ? 'activated' : 'deactivated'}`);
    } catch {
      addToast('error', 'Failed to toggle QR');
    } finally {
      setIsToggling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <Card><div className="skeleton h-96 rounded" /></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My QR Code</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Your emergency QR code — print it and keep it in your wallet
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* QR Display */}
        <Card className="flex flex-col items-center">
          {qr?.is_active ? (
            <>
              {qr.qr_image && (
                <img
                  src={qr.qr_image}
                  alt="Your MedVault Emergency QR Code"
                  className="w-64 h-64 sm:w-80 sm:h-80 rounded-lg border-4 border-teal-100 dark:border-teal-900/30 p-2 bg-white"
                />
              )}
              <div className="mt-4 text-center">
                <p className="font-bold text-xl text-gray-900 dark:text-white">{user?.full_name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Scan in emergency for instant medical info
                </p>
              </div>
            </>
          ) : (
            <div className="w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
              <div className="text-center">
                <span className="text-5xl block mb-2">🚫</span>
                <p className="text-gray-500 dark:text-gray-400 font-medium">QR Deactivated</p>
                <p className="text-sm text-gray-400">Activate to enable emergency access</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6 w-full">
            <Button onClick={handleDownload} disabled={!qr?.is_active} className="flex-1">
              📥 Download PNG
            </Button>
            <Button
              variant={qr?.is_active ? 'danger' : 'primary'}
              onClick={handleToggle}
              isLoading={isToggling}
              className="flex-1"
            >
              {qr?.is_active ? '⏸ Deactivate' : '▶ Activate'}
            </Button>
          </div>
        </Card>

        {/* QR Info */}
        <div className="space-y-4">
          <Card title="QR Status">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <Badge variant={qr?.is_active ? 'success' : 'danger'}>
                  {qr?.is_active ? '● Active' : '○ Inactive'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">Created</span>
                <span className="text-sm text-gray-900 dark:text-white">
                  {qr?.created_at ? new Date(qr.created_at).toLocaleDateString() : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">Last Regenerated</span>
                <span className="text-sm text-gray-900 dark:text-white">
                  {qr?.regenerated_at ? new Date(qr.regenerated_at).toLocaleDateString() : 'Never'}
                </span>
              </div>
              {qr?.emergency_url && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Emergency URL</p>
                  <p className="text-sm font-mono text-teal-600 dark:text-teal-400 break-all">
                    {qr.emergency_url}
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Card title="Regenerate QR">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              Regenerating creates a new QR code and invalidates the old one.
              Use this if your QR was compromised or shared with unauthorized people.
            </p>
            <Button variant="danger" onClick={() => setShowRegenConfirm(true)}>
              🔄 Regenerate QR Code
            </Button>
          </Card>

          <Card title="Tips">
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li>📌 Print the QR and keep it in your wallet</li>
              <li>📱 Set it as your phone lock screen</li>
              <li>🏷️ Stick it on your helmet or car dashboard</li>
              <li>👨‍👩‍👧 Share with family members</li>
              <li>🔄 Regenerate if you suspect misuse</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Regenerate Confirmation */}
      <Modal
        isOpen={showRegenConfirm}
        onClose={() => setShowRegenConfirm(false)}
        title="Regenerate QR Code?"
        size="sm"
      >
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          This will create a new QR code and <strong>permanently invalidate</strong> the old one.
          Any printed copies of the old QR will stop working.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowRegenConfirm(false)} className="flex-1">
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRegenerate} isLoading={isRegenerating} className="flex-1">
            Regenerate
          </Button>
        </div>
      </Modal>
    </div>
  );
}
