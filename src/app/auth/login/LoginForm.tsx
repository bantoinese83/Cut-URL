'use client';

import { useState } from 'react';
import { useAuth, useForm, useToastContext } from '@/hooks';
import { checkAuthRateLimit } from './actions';

interface LoginFormValues extends Record<string, unknown> {
  email: string;
  password: string;
}

export default function LoginForm() {
  const { signIn, signUp, isLoading: authLoading } = useAuth();
  const { showToast } = useToastContext();
  const [isSignUp, setIsSignUp] = useState(false);

  const validate = (values: LoginFormValues): Record<string, string> | null => {
    const errors: Record<string, string> = {};

    if (!values['email'] || !String(values['email']).trim()) {
      errors['email'] = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values['email']))) {
      errors['email'] = 'Please enter a valid email address';
    }

    if (!values['password'] || String(values['password']).length < 6) {
      errors['password'] = 'Password must be at least 6 characters long';
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const { values, errors, isLoading, handleChange, handleSubmit, setError } =
    useForm<LoginFormValues>({
      initialValues: {
        email: '',
        password: '',
      },
      validate,
      onSubmit: async (values) => {
        // Check rate limit before authentication
        const rateLimitCheck = await checkAuthRateLimit();
        if (!rateLimitCheck.success) {
          setError(rateLimitCheck.error || 'Too many attempts. Please try again later.');
          return { error: rateLimitCheck.error || 'Too many attempts. Please try again later.' };
        }

        if (isSignUp) {
          const result = await signUp(String(values['email']), String(values['password']));
          if (result.error) {
            setError(result.error);
            return { error: result.error };
          }
          showToast('Check your email for the confirmation link!', 'success');
          return { data: { success: true } };
        } else {
          const result = await signIn(String(values['email']), String(values['password']));
          if (result.error) {
            setError(result.error);
            return { error: result.error };
          }
          return { data: { success: true } };
        }
      },
    });

  const isLoadingState = isLoading || authLoading;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors['form'] && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm backdrop-blur-sm">
          {errors['form']}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-neutral-300 mb-2">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={String(values['email'])}
          onChange={handleChange('email')}
          required
          className={`w-full px-4 py-3 bg-neutral-200/90 border border-neutral-300/50 rounded-xl focus:outline-none focus:ring-2 text-black placeholder-neutral-500 transition-all ${
            errors['email']
              ? 'border-red-500/50 focus:ring-red-500/50'
              : 'focus:ring-orange-500/50 focus:border-orange-500/50'
          }`}
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
        />
        {errors['email'] && <p className="text-red-400 text-xs mt-1">{errors['email']}</p>}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-neutral-300 mb-2">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={String(values['password'])}
          onChange={handleChange('password')}
          required
          minLength={6}
          className={`w-full px-4 py-3 bg-neutral-200/90 border border-neutral-300/50 rounded-xl focus:outline-none focus:ring-2 text-black placeholder-neutral-500 transition-all ${
            errors['password']
              ? 'border-red-500/50 focus:ring-red-500/50'
              : 'focus:ring-orange-500/50 focus:border-orange-500/50'
          }`}
          placeholder="••••••••"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
        />
        {errors['password'] && <p className="text-red-400 text-xs mt-1">{errors['password']}</p>}
      </div>

      <button
        type="submit"
        disabled={isLoadingState}
        className="group relative w-full overflow-hidden transition-all duration-300 ease-out hover:scale-[1.02] active:scale-95 text-white bg-[#0A0A0A] border border-orange-500/30 rounded-full py-2.5 px-6 font-semibold hover:shadow-[0_0_30px_rgba(249,115,22,0.3)] shadow-[0_0_20px_rgba(249,115,22,0.15)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {isLoadingState ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Loading...
            </>
          ) : (
            <>
              {isSignUp ? 'Sign Up' : 'Sign In'}
              <svg
                className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7"></path>
              </svg>
            </>
          )}
        </span>
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-orange-400 hover:text-orange-300 text-sm transition-colors"
        >
          {isSignUp ? 'Already have an account? Sign in' : 'Don&apos;t have an account? Sign up'}
        </button>
      </div>
    </form>
  );
}
