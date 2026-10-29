import { useState, useCallback } from 'react';
import { useToast } from '../context/ToastContext';

export function useApi<T>(apiCall: (...args: unknown[]) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  const execute = useCallback(
    async (...args: unknown[]) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiCall(...args);
        setData(result);
        return result;
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'An error occurred';
        setError(message);
        addToast('error', message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [apiCall, addToast]
  );

  return { data, isLoading, error, execute, setData };
}
