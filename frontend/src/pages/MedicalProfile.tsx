import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { profileApi, MedicalProfile } from '../services/profile.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import TagInput from '../components/ui/TagInput';
import ProgressBar from '../components/ui/ProgressBar';
import { BLOOD_GROUPS } from '../utils/constants';

interface ProfileFormData {
  blood_group: string;
  height: string;
  weight: string;
  organ_donor: boolean;
  notes: string;
}

export default function MedicalProfilePage() {
  const { addToast } = useToast();
  const [profile, setProfile] = useState<MedicalProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [completeness, setCompleteness] = useState(0);

  const [allergies, setAllergies] = useState<string[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [medications, setMedications] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileRes, compRes] = await Promise.all([
          profileApi.get(),
          profileApi.getCompleteness(),
        ]);
        const p = profileRes.data.data;
        setProfile(p);
        setAllergies(p.allergies || []);
        setConditions(p.medical_conditions || []);
        setMedications(p.current_medications || []);
        setCompleteness(compRes.data.data.completeness);
        reset({
          blood_group: p.blood_group || '',
          height: p.height?.toString() || '',
          weight: p.weight?.toString() || '',
          organ_donor: p.organ_donor,
          notes: p.notes || '',
        });
      } catch {
        addToast('error', 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [reset, addToast]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    try {
      const res = await profileApi.update({
        blood_group: data.blood_group || null,
        allergies,
        medical_conditions: conditions,
        current_medications: medications,
        height: data.height ? parseFloat(data.height) : null,
        weight: data.weight ? parseFloat(data.weight) : null,
        organ_donor: data.organ_donor,
        notes: data.notes || null,
      });
      setProfile(res.data.data);
      const compRes = await profileApi.getCompleteness();
      setCompleteness(compRes.data.data.completeness);
      addToast('success', 'Profile updated successfully');
    } catch {
      addToast('error', 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="skeleton h-4 w-64 rounded" />
        <Card><div className="skeleton h-96 rounded" /></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Medical Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Keep your medical information up to date for emergencies
          </p>
        </div>
        <div className="w-full sm:w-64">
          <ProgressBar
            value={completeness}
            label="Completeness"
            color={completeness >= 80 ? 'green' : completeness >= 50 ? 'yellow' : 'red'}
          />
        </div>
      </div>

      {/* User Info */}
      {profile?.user && (
        <Card title="Personal Information">
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Name:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{profile.user.full_name}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Email:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{profile.user.email}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Phone:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{profile.user.phone || 'Not set'}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Date of Birth:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{profile.user.date_of_birth || 'Not set'}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Medical Info Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card title="Medical Information" action={<Button type="submit" isLoading={isSaving}>Save Changes</Button>}>
          <div className="space-y-6">
            {/* Blood Group */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Blood Group
              </label>
              <select
                {...register('blood_group')}
                className="input-field"
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {/* Allergies */}
            <TagInput
              label="Allergies"
              tags={allergies}
              onChange={setAllergies}
              placeholder="e.g., Penicillin, Peanuts"
            />

            {/* Medical Conditions */}
            <TagInput
              label="Medical Conditions / History"
              tags={conditions}
              onChange={setConditions}
              placeholder="e.g., Diabetes, Hypertension"
            />

            {/* Current Medications */}
            <TagInput
              label="Current Medications"
              tags={medications}
              onChange={setMedications}
              placeholder="e.g., Metformin 500mg"
            />

            {/* Height & Weight */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Height (cm)"
                type="number"
                step="0.1"
                placeholder="175.5"
                error={errors.height?.message}
                {...register('height')}
              />
              <Input
                label="Weight (kg)"
                type="number"
                step="0.1"
                placeholder="70.0"
                error={errors.weight?.message}
                {...register('weight')}
              />
            </div>

            {/* Organ Donor */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('organ_donor')}
                className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                I am an organ donor
              </span>
            </label>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Additional Notes
              </label>
              <textarea
                {...register('notes')}
                rows={4}
                className="input-field resize-none"
                placeholder="Any additional medical information..."
              />
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}
