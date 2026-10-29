import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authApi } from '../services/auth.api';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ForgotPassword() {
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>();

  const onSubmit = async (data: { email: string }) => {
    setIsLoading(true);
    try {
      await authApi.forgotPassword(data.email);
      setSent(true);
      addToast('success', 'Reset link sent (check console if no email configured)');
    } catch {
      addToast('error', 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🔑</span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">Forgot Password</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <Card>
          {sent ? (
            <div className="text-center py-6">
              <span className="text-5xl block mb-4">📧</span>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Check Your Email</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
                If an account exists with that email, a reset link has been sent.
                <br />
                <strong>Note:</strong> If no email service is configured, check the backend console for the reset link.
              </p>
              <Link to="/login" className="inline-block mt-4 text-teal-600 hover:text-teal-700 font-medium text-sm">
                ← Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email', { required: 'Email is required' })}
              />
              <Button type="submit" isLoading={isLoading} className="w-full">
                Send Reset Link
              </Button>
              <p className="text-center text-sm">
                <Link to="/login" className="text-teal-600 hover:text-teal-700 dark:text-teal-400">
                  ← Back to Login
                </Link>
              </p>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
