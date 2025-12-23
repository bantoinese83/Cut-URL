'use client';

import { useState } from 'react';
import { useToastContext } from '@/contexts/ToastContext';

interface CopyButtonProps {
  shortKey: string;
  className?: string;
}

export default function CopyButton({ shortKey, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToastContext();

  const handleCopy = async () => {
    const url = `${window.location.origin}/r/${shortKey}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select text
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      showToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`text-orange-400 hover:text-orange-300 font-mono transition-all hover:underline ${
        copied ? 'text-green-400' : ''
      } ${className}`}
      aria-label={`Copy short URL /r/${shortKey}`}
    >
      {copied ? (
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copied!
        </span>
      ) : (
        `/r/${shortKey}`
      )}
    </button>
  );
}

