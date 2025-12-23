'use client';

import { createShortLink, deleteLink, updateLink } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';

interface CreateLinkResult {
  shortKey: string;
  shortUrl: string;
}

interface UseLinksReturn {
  createLink: (url: string) => Promise<{ error: string | null; data: CreateLinkResult | null }>;
  updateLinkById: (
    id: string,
    newUrl: string,
    key: string,
    version: number
  ) => Promise<{ error: string | null }>;
  deleteLinkById: (id: string, key: string) => Promise<{ error: string | null; success: boolean }>;
  isLoading: boolean;
}

/**
 * Links management hook - handles link CRUD operations
 * Separates business logic from UI components
 */
export function useLinks(): UseLinksReturn {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const createLink = useCallback(
    async (url: string): Promise<{ error: string | null; data: CreateLinkResult | null }> => {
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append('url', url);

        const result = await createShortLink(formData);

        if (result.error) {
          return { error: result.error, data: null };
        }

        if (!result.data) {
          return { error: 'Failed to create link', data: null };
        }

        const shortUrl =
          typeof window !== 'undefined'
            ? `${window.location.origin}/r/${result.data.short_key}`
            : `/r/${result.data.short_key}`;

        router.refresh();

        return {
          error: null,
          data: {
            shortKey: result.data.short_key,
            shortUrl,
          },
        };
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create link';
        return { error: errorMessage, data: null };
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const updateLinkById = useCallback(
    async (
      id: string,
      newUrl: string,
      key: string,
      version: number
    ): Promise<{ error: string | null }> => {
      setIsLoading(true);
      try {
        const result = await updateLink(id, newUrl, key, version);

        if (result.error) {
          return { error: result.error };
        }

        router.refresh();
        return { error: null };
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update link';
        return { error: errorMessage };
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const deleteLinkById = useCallback(
    async (id: string, key: string): Promise<{ error: string | null; success: boolean }> => {
      setIsLoading(true);
      try {
        const result = await deleteLink(id, key);

        if (result.error) {
          return { error: result.error, success: false };
        }

        router.refresh();
        return { error: null, success: true };
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete link';
        return { error: errorMessage, success: false };
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  return {
    createLink,
    updateLinkById,
    deleteLinkById,
    isLoading,
  };
}
