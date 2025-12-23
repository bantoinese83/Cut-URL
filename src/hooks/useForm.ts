'use client';

import { useState, useCallback, FormEvent } from 'react';

interface UseFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => Promise<{ error?: string; data?: unknown }>;
  validate?: (values: T) => Record<keyof T, string> | null;
}

interface UseFormReturn<T> {
  values: T;
  errors: Record<string, string>;
  isLoading: boolean;
  handleChange: (
    name: keyof T
  ) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  reset: () => void;
  setError: (error: string) => void;
  setValue: <K extends keyof T>(name: K, value: T[K]) => void;
}

/**
 * Generic form hook - handles form state, validation, and submission
 * Follows DRY principle by centralizing form logic
 */
export function useForm<T extends Record<string, unknown>>({
  initialValues,
  onSubmit,
  validate,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = useCallback(
    (name: keyof T) => {
      return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = e.target.value;
        setValues((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field when user starts typing
        if (errors[name as string]) {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[name as string];
            return newErrors;
          });
        }
      };
    },
    [errors]
  );

  const setValue = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const setError = useCallback((error: string) => {
    setErrors({ form: error });
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
  }, [initialValues]);

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setErrors({});

      // Client-side validation
      if (validate) {
        const validationErrors = validate(values);
        if (validationErrors) {
          setErrors(validationErrors as Record<string, string>);
          return;
        }
      }

      setIsLoading(true);
      try {
        const result = await onSubmit(values);
        if (result.error) {
          setErrors({ form: result.error });
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unexpected error occurred';
        setErrors({ form: errorMessage });
      } finally {
        setIsLoading(false);
      }
    },
    [values, onSubmit, validate]
  );

  return {
    values,
    errors,
    isLoading,
    handleChange,
    handleSubmit,
    reset,
    setError,
    setValue,
  };
}
