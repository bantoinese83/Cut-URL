'use client';

import { useLinks, useClipboard, useToastContext, useUrlValidation } from '@/hooks';
import { useState, useEffect, useRef } from 'react';

export default function CreateLinkForm() {
  const [url, setUrl] = useState('');
  const [success, setSuccess] = useState<{ shortKey: string; shortUrl: string } | null>(null);
  const { createLink, isLoading } = useLinks();
  const { copy, copied } = useClipboard();
  const { showToast } = useToastContext();
  const { isValid, error: validationError, normalizedUrl } = useUrlValidation(url);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on mount and handle Cmd/Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to focus input
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    // Focus input on mount
    inputRef.current?.focus();

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isValid || !normalizedUrl) {
      showToast(validationError || 'Please enter a valid web address', 'error');
      return;
    }

    const result = await createLink(normalizedUrl);

    if (result.error) {
      showToast(result.error, 'error');
    } else if (result.data) {
      setSuccess(result.data);
      setUrl('');
      showToast('Link created successfully!', 'success');
      // Auto-focus back to input for next link
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const handleCopy = async () => {
    if (success) {
      const copied = await copy(success.shortUrl);
      if (copied) {
        showToast('Copied to clipboard!', 'success');
      } else {
        showToast(
          "We couldn't copy the link. Please try selecting and copying it manually.",
          'error'
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-8">
        <div className="space-y-6">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-neutral-300 mb-2">
              Enter your long URL
            </label>
            <input
              ref={inputRef}
              type="url"
              id="url"
              name="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onFocus={(e) => e.target.select()}
              required
              placeholder="https://example.com/very/long/url"
              aria-label="Enter URL to shorten"
              autoComplete="url"
              aria-describedby={validationError && url ? 'url-error' : undefined}
              className={`w-full px-4 py-3 bg-[#0A0A0A]/50 border rounded-xl focus:outline-none focus:ring-2 text-white placeholder-neutral-500 transition-all ${
                validationError && url
                  ? 'border-red-500/50 focus:ring-red-500/50'
                  : 'border-white/10 focus:ring-orange-500/50 focus:border-orange-500/50'
              }`}
            />
            {validationError && url && (
              <p id="url-error" className="text-red-400 text-xs mt-1" role="alert">
                {validationError}
              </p>
            )}
            <p className="text-neutral-500 text-xs mt-2">
              Press <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] font-mono">⌘K</kbd> or <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] font-mono">Ctrl+K</kbd> to focus
            </p>
          </div>

          {success && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <p className="font-semibold mb-3 text-green-300 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Link created successfully!
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={success.shortUrl}
                  onFocus={(e) => e.target.select()}
                  aria-label="Short URL"
                  className="flex-1 px-3 py-2 bg-[#0A0A0A]/50 border border-white/10 rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={copied ? 'Copied to clipboard' : 'Copy to clipboard'}
                  className={`px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all duration-200 shadow-[0_0_20px_rgba(249,115,22,0.3)] ${
                    copied
                      ? 'bg-green-600 hover:bg-green-500 scale-105'
                      : 'bg-orange-600 hover:bg-orange-500 hover:scale-105 active:scale-95'
                  }`}
                >
                  {copied ? (
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !isValid}
            aria-label="Create short link"
            className="group relative w-full overflow-hidden transition-all duration-300 ease-out hover:scale-[1.02] active:scale-95 hover:border-orange-500/50 text-white bg-[#0A0A0A] border-white/20 border rounded-xl py-3 px-6 font-semibold hover:shadow-[0_0_30px_rgba(249,115,22,0.3)] shadow-[0_0_20px_rgba(249,115,22,0.15)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-orange-500/50"
          >
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {isLoading ? (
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
                  Creating...
                </>
              ) : (
                <>
                  Create Short Link
                  <svg
                    className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14M13 5l7 7-7 7"
                    ></path>
                  </svg>
                </>
              )}
            </span>
            <span className="pointer-events-none absolute bottom-0 left-1/2 right-1/2 h-px bg-gradient-to-r from-transparent to-transparent opacity-80 transition-[left,right] duration-500 ease-out group-hover:left-0 group-hover:right-0 via-orange-400"></span>
          </button>
        </div>
      </form>
    </div>
  );
}
