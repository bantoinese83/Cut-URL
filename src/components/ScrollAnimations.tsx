'use client';

import { useEffect, useRef } from 'react';

export default function ScrollAnimations() {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementsRef = useRef<Set<Element>>(new Set());

  useEffect(() => {
    // Create observer with optimized options
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            // Unobserve after animation to reduce work
            observer.unobserve(entry.target);
            elementsRef.current.delete(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    observerRef.current = observer;

    // Find and observe elements
    const elements = document.querySelectorAll('.animate-on-scroll');
    const elementsSet = new Set<Element>();
    elements.forEach((el) => {
      elementsSet.add(el);
      observer.observe(el);
    });
    elementsRef.current = elementsSet;

    // Cleanup function
    return () => {
      // Unobserve all remaining elements
      elementsSet.forEach((el) => {
        observer.unobserve(el);
      });
      elementsSet.clear();

      // Disconnect observer
      observer.disconnect();
      observerRef.current = null;
    };
  }, []);

  return null;
}
