import { useState, useEffect } from 'react';
import { sharingApi } from '../services/sharing.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { formatDate } from '../utils/formatters';

interface PatientRecord {
  access_id: number;
  patient_id: number;
  patient_name: string;
  patient_email: string;
  blood_group: string | null;
  expires_at: string | null;
  is_revoked: boolean;
  created_at: string;
}

interface PatientFullProfile {
  profile: {
    blood_group: string | null;
    allergies: string[];
    medical_conditions: string[];
    current_medications: string[];
    notes: string;
    user: { full_name: string; date_of_birth: string | null };
  };
  emergency_contacts: { name: string; relationship: string; phone: string }[];
  reports: { title: string; report_type: string; uploaded_at: string }[];
}

export default function DoctorDashboard() {
  const { addToast } = useToast();
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState<PatientFullProfile | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await sharingApi.getPatients();
        setPatients(res.data.data || []);
      } catch {
        addToast('error', 'Failed to load patients');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [addToast]);

  const viewProfile = async (patientId: number) => {
    setIsProfileLoading(true);
    setShowProfileModal(true);
    try {
      const res = await sharingApi.getPatientProfile(patientId);
      setSelectedProfile(res.data.data);
    } catch {
      addToast('error', 'Failed to load patient profile');
      setShowProfileModal(false);
    } finally {
      setIsProfileLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => <Card key={i}><div className="skeleton h-24 rounded" /></Card>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Patients</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {patients.length} patient(s) have shared their records with you
        </p>
      </div>

      {patients.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <span className="text-5xl block mb-4">👥</span>
            <h3 className="text-lg font-semibold">No Patients Yet</h3>
            <p className="text-gray-500 mt-2">Patients can share access from their MedVault dashboard.</p>
          </div>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {patients.map((p) => (
            <Card key={p.access_id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xl font-bold text-blue-700 dark:text-blue-300">
                    {p.patient_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{p.patient_name}</h3>
                    <p className="text-sm text-gray-500">{p.patient_email}</p>
                    {p.blood_group && <Badge variant="danger">{p.blood_group}</Badge>}
                  </div>
                </div>
                <Button size="sm" onClick={() => viewProfile(p.patient_id)}>
                  View Profile
                </Button>
              </div>
              <div className="mt-3 text-xs text-gray-400">
                Shared {formatDate(p.created_at)}
                {p.expires_at && ` · Expires ${formatDate(p.expires_at)}`}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Patient Profile Modal */}
      <Modal
        isOpen={showProfileModal}
        onClose={() => { setShowProfileModal(false); setSelectedProfile(null); }}
        title={selectedProfile?.profile.user.full_name || 'Patient Profile'}
        size="lg"
      >
        {isProfileLoading ? (
          <div className="skeleton h-64 rounded" />
        ) : selectedProfile ? (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Blood:</span> <strong>{selectedProfile.profile.blood_group || '—'}</strong></div>
              <div><span className="text-gray-500">DOB:</span> <strong>{selectedProfile.profile.user.date_of_birth || '—'}</strong></div>
            </div>

            {selectedProfile.profile.allergies.length > 0 && (
              <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                <h4 className="font-bold text-red-700 dark:text-red-400">⚠️ Allergies</h4>
                <p className="text-sm">{selectedProfile.profile.allergies.join(', ')}</p>
              </div>
            )}

            {selectedProfile.profile.medical_conditions.length > 0 && (
              <div>
                <h4 className="font-semibold">Conditions</h4>
                <ul className="text-sm list-disc pl-4 text-gray-600 dark:text-gray-400">
                  {selectedProfile.profile.medical_conditions.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            )}

            {selectedProfile.profile.current_medications.length > 0 && (
              <div>
                <h4 className="font-semibold">Medications</h4>
                <ul className="text-sm list-disc pl-4 text-gray-600 dark:text-gray-400">
                  {selectedProfile.profile.current_medications.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>
            )}

            {selectedProfile.profile.notes && (
              <div>
                <h4 className="font-semibold">Notes</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedProfile.profile.notes}</p>
              </div>
            )}

            {selectedProfile.emergency_contacts.length > 0 && (
              <div>
                <h4 className="font-semibold">Emergency Contacts</h4>
                {selectedProfile.emergency_contacts.map((c, i) => (
                  <p key={i} className="text-sm">📞 {c.name} ({c.relationship}): {c.phone}</p>
                ))}
              </div>
            )}

            {selectedProfile.reports.length > 0 && (
              <div>
                <h4 className="font-semibold">Reports ({selectedProfile.reports.length})</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedProfile.reports.map((r, i) => (
                    <li key={i}>{r.title} — {r.report_type} ({formatDate(r.uploaded_at)})</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
