import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authApi } from '../services/auth.api';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<{ new_password: string; confirm_password: string }>();

  const onSubmit = async (data: { new_password: string; confirm_password: string }) => {
    if (data.new_password !== data.confirm_password) {
      addToast('error', 'Passwords do not match');
      return;
    }
    if (!token) {
      addToast('error', 'Invalid reset link');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword(token, data.new_password);
      addToast('success', 'Password reset successfully!');
      navigate('/login');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Reset failed';
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <Card className="max-w-md text-center">
          <span className="text-5xl block mb-4">⚠️</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Invalid Link</h2>
          <p className="text-gray-500 mt-2">This password reset link is invalid or has expired.</p>
          <Link to="/forgot-password" className="inline-block mt-4 text-teal-600 font-medium">
            Request a new link
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🔐</span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">Reset Password</h1>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="New Password"
              type="password"
              placeholder="Min 8 characters"
              error={errors.new_password?.message}
              {...register('new_password', { required: 'Password is required', minLength: 8 })}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              error={
                errors.confirm_password?.message ||
                (watch('confirm_password') && watch('new_password') !== watch('confirm_password')
                  ? 'Passwords do not match'
                  : undefined)
              }
              {...register('confirm_password', { required: 'Please confirm' })}
            />
            <Button type="submit" isLoading={isLoading} className="w-full">
              Reset Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
