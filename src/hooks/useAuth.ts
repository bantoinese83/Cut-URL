'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';
import { getUserFriendlyError } from '@/lib/errorMessages';

interface UseAuthReturn {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null; success?: boolean }>;
  signOut: () => Promise<void>;
  isLoading: boolean;
}

/**
 * Authentication hook - handles sign in, sign up, and sign out
 * Separates auth logic from UI components
 */
export function useAuth(): UseAuthReturn {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const signIn = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return { error: getUserFriendlyError(error.message) };
        }

        router.push('/dashboard');
        router.refresh();
        return { error: null };
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "We couldn't sign you in. Please try again.";
        return { error: getUserFriendlyError(errorMessage) };
      } finally {
        setIsLoading(false);
      }
    },
    [router, supabase]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
          },
        });

        if (error) {
          return { error: error.message, success: false };
        }

        return { error: null, success: true };
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "We couldn't create your account. Please try again.";
        return { error: getUserFriendlyError(errorMessage), success: false };
      } finally {
        setIsLoading(false);
      }
    },
    [supabase]
  );

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      router.push('/');
      router.refresh();
    } catch (error: unknown) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [router, supabase]);

  return {
    signIn,
    signUp,
    signOut,
    isLoading,
  };
}
