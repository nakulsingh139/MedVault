import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { sharingApi } from '../services/sharing.api';
import { useToast } from '../context/ToastContext';
import { grantAccessSchema, GrantAccessFormData } from '../utils/validators';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import { formatDate } from '../utils/formatters';

interface AccessRecord {
  id: number;
  expires_at: string | null;
  is_revoked: boolean;
  created_at: string;
  doctor_id?: number;
  doctor_name?: string;
  doctor_email?: string;
  patient_id?: number;
  patient_name?: string;
  patient_email?: string;
  blood_group?: string;
  access_id?: number;
}

export default function SharingAccess() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Patient state
  const [grantedAccess, setGrantedAccess] = useState<AccessRecord[]>([]);

  // Doctor state
  const [patients, setPatients] = useState<AccessRecord[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GrantAccessFormData>({
    resolver: zodResolver(grantAccessSchema),
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        if (user?.role === 'patient') {
          const res = await sharingApi.getGranted();
          setGrantedAccess(res.data.data || []);
        } else if (user?.role === 'doctor') {
          const res = await sharingApi.getPatients();
          setPatients(res.data.data || []);
        }
      } catch {
        addToast('error', 'Failed to load sharing data');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [user?.role, addToast]);

  const handleGrant = async (data: GrantAccessFormData) => {
    setIsSaving(true);
    try {
      await sharingApi.grant({
        doctor_email: data.doctor_email,
        expires_at: data.expires_at || undefined,
      });
      addToast('success', `Access granted to ${data.doctor_email}`);
      setShowGrantModal(false);
      reset();
      const res = await sharingApi.getGranted();
      setGrantedAccess(res.data.data || []);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      addToast('error', msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRevoke = async (id: number) => {
    if (!confirm('Revoke this doctor\'s access?')) return;
    try {
      await sharingApi.revoke(id);
      addToast('success', 'Access revoked');
      const res = await sharingApi.getGranted();
      setGrantedAccess(res.data.data || []);
    } catch {
      addToast('error', 'Failed to revoke access');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <Card><div className="skeleton h-48 rounded" /></Card>
      </div>
    );
  }

  // Doctor view
  if (user?.role === 'doctor') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Patients</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Patients who have shared their records with you
          </p>
        </div>

        {patients.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <span className="text-5xl block mb-4">👥</span>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No Patients Yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Patients can share their records with you from their Sharing page.
              </p>
            </div>
          </Card>
        ) : (
          <Card noPadding>
            <Table
              columns={[
                { key: 'patient_name', header: 'Patient', render: (row: Record<string, unknown>) => <span className="font-medium">{String(row.patient_name)}</span> },
                { key: 'patient_email', header: 'Email' },
                { key: 'blood_group', header: 'Blood', render: (row: Record<string, unknown>) => <Badge variant="danger">{String(row.blood_group || '—')}</Badge> },
                { key: 'created_at', header: 'Shared On', render: (row: Record<string, unknown>) => formatDate(String(row.created_at)) },
                { key: 'expires_at', header: 'Expires', render: (row: Record<string, unknown>) => row.expires_at ? formatDate(String(row.expires_at)) : <Badge variant="success">No Expiry</Badge> },
              ]}
              data={patients as unknown as Record<string, unknown>[]}
              keyField="access_id"
            />
          </Card>
        )}
      </div>
    );
  }

  // Patient view
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sharing & Access</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage which doctors can view your full medical records
          </p>
        </div>
        <Button onClick={() => setShowGrantModal(true)}>🔗 Share with Doctor</Button>
      </div>

      {grantedAccess.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <span className="text-5xl block mb-4">🔗</span>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No Shared Access</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
              Grant a doctor access to your full medical profile. They'll be able to view
              your conditions, medications, reports, and more.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {grantedAccess.map((access) => (
            <Card key={access.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-lg font-bold text-blue-700 dark:text-blue-300">
                    👨‍⚕️
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{access.doctor_name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{access.doctor_email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    {access.is_revoked ? (
                      <Badge variant="danger">Revoked</Badge>
                    ) : access.expires_at && new Date(access.expires_at) < new Date() ? (
                      <Badge variant="warning">Expired</Badge>
                    ) : (
                      <Badge variant="success">Active</Badge>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {access.expires_at ? `Expires ${formatDate(access.expires_at)}` : 'No expiry'}
                    </p>
                  </div>
                  {!access.is_revoked && (
                    <Button variant="danger" size="sm" onClick={() => handleRevoke(access.id)}>
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Grant Access Modal */}
      <Modal
        isOpen={showGrantModal}
        onClose={() => setShowGrantModal(false)}
        title="Share with Doctor"
      >
        <form onSubmit={handleSubmit(handleGrant)} className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter the doctor's registered email address. They will be able to view your
            full medical profile, reports, and emergency contacts.
          </p>
          <Input
            label="Doctor's Email"
            type="email"
            placeholder="doctor@hospital.com"
            error={errors.doctor_email?.message}
            {...register('doctor_email')}
          />
          <Input
            label="Expiry Date (optional)"
            type="date"
            helperText="Leave empty for no expiry"
            {...register('expires_at')}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowGrantModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving} className="flex-1">
              Grant Access
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
