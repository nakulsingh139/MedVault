import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { authApi } from '../services/auth.api';
import { profileApi } from '../services/profile.api';
import { aiApi } from '../services/ai.api';
import { changePasswordSchema, ChangePasswordFormData } from '../utils/validators';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const { addToast } = useToast();
  const { isDark, toggle: toggleTheme } = useTheme();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingConsent, setIsUpdatingConsent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const [profileName, setProfileName] = useState(user?.full_name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  const onChangePassword = async (data: ChangePasswordFormData) => {
    if (data.new_password !== data.confirm_password) {
      addToast('error', 'Passwords do not match');
      return;
    }
    setIsChangingPassword(true);
    try {
      await authApi.changePassword({
        current_password: data.current_password,
        new_password: data.new_password,
      });
      addToast('success', 'Password changed successfully');
      reset();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      addToast('error', msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const onUpdateProfile = async () => {
    setIsUpdatingProfile(true);
    try {
      await profileApi.updateUser({
        full_name: profileName,
        phone: profilePhone || undefined,
      });
      await refreshUser();
      addToast('success', 'Profile updated');
    } catch {
      addToast('error', 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onToggleConsent = async () => {
    setIsUpdatingConsent(true);
    try {
      const newConsent = !user?.ai_consent;
      await aiApi.updateConsent(newConsent);
      await refreshUser();
      addToast('success', `AI consent ${newConsent ? 'enabled' : 'disabled'}`);
    } catch {
      addToast('error', 'Failed to update consent');
    } finally {
      setIsUpdatingConsent(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      {/* Account Info */}
      <Card title="Account Information">
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
          />
          <Input
            label="Email"
            value={user?.email || ''}
            disabled
            helperText="Email cannot be changed"
          />
          <Input
            label="Phone"
            value={profilePhone}
            onChange={(e) => setProfilePhone(e.target.value)}
          />
          <div className="text-sm text-gray-500">
            <span>Role: </span>
            <span className="font-medium capitalize text-gray-900 dark:text-white">{user?.role}</span>
          </div>
          <Button onClick={onUpdateProfile} isLoading={isUpdatingProfile}>
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Change Password */}
      <Card title="Change Password">
        <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            error={errors.current_password?.message}
            {...register('current_password')}
          />
          <Input
            label="New Password"
            type="password"
            error={errors.new_password?.message}
            {...register('new_password')}
          />
          <Input
            label="Confirm New Password"
            type="password"
            error={errors.confirm_password?.message}
            {...register('confirm_password')}
          />
          <Button type="submit" isLoading={isChangingPassword}>
            Update Password
          </Button>
        </form>
      </Card>

      {/* Appearance */}
      <Card title="Appearance">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
            <p className="text-sm text-gray-500">Toggle between light and dark theme</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-7 rounded-full transition-colors
              ${isDark ? 'bg-teal-600' : 'bg-gray-300'}`}
            role="switch"
            aria-checked={isDark}
          >
            <span
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform
                ${isDark ? 'translate-x-7' : 'translate-x-0.5'}`}
            />
          </button>
        </div>
      </Card>

      {/* AI Consent */}
      <Card title="AI & Data Privacy">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">AI Features Consent</p>
            <p className="text-sm text-gray-500 max-w-md">
              Allow MedVault to send your medical data to AI services for report summarization,
              drug interaction checks, and health chat. Your QR token and password are never shared.
            </p>
          </div>
          <button
            onClick={onToggleConsent}
            disabled={isUpdatingConsent}
            className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0
              ${user?.ai_consent ? 'bg-teal-600' : 'bg-gray-300'}`}
            role="switch"
            aria-checked={user?.ai_consent}
          >
            <span
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform
                ${user?.ai_consent ? 'translate-x-7' : 'translate-x-0.5'}`}
            />
          </button>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card title="Danger Zone" className="border-red-200 dark:border-red-900">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Once you log out, you'll need to sign in again.
        </p>
        <Button variant="danger" onClick={handleLogout}>
          🚪 Log Out
        </Button>
      </Card>
    </div>
  );
}
