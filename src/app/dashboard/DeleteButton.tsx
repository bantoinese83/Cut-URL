'use client';

import { useState } from 'react';
import { useLinks, useToastContext } from '@/hooks';

interface DeleteButtonProps {
  linkId: string;
  linkKey: string;
}

export default function DeleteButton({ linkId, linkKey }: DeleteButtonProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { deleteLinkById, isLoading } = useLinks();
  const { showToast } = useToastContext();

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      // Auto-reset confirmation after 5 seconds
      setTimeout(() => {
        setConfirmDelete(false);
      }, 5000);
      return;
    }

    const result = await deleteLinkById(linkId, linkKey);

    if (result.error) {
      showToast(result.error, 'error');
      setConfirmDelete(false);
    } else if (result.success) {
      showToast('Link deleted successfully', 'success');
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isLoading}
      aria-label={confirmDelete ? 'Confirm deletion' : 'Delete link'}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all min-w-[80px] ${
        confirmDelete
          ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 hover:scale-105 active:scale-95'
          : 'bg-white/5 hover:bg-white/10 text-neutral-400 border border-white/10 hover:scale-105 active:scale-95'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {isLoading ? (
        <span className="flex items-center gap-1.5 justify-center">
          <svg
            className="animate-spin h-3 w-3"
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
          Deleting...
        </span>
      ) : confirmDelete ? (
        <span className="flex items-center gap-1.5 justify-center">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Confirm
        </span>
      ) : (
        <span className="flex items-center gap-1.5 justify-center">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          Delete
        </span>
      )}
    </button>
  );
}
