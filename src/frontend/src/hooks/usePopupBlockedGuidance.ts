import { useState, useEffect, useCallback } from 'react';

/**
 * Hook to detect if a popup/window was likely blocked by the browser.
 * Starts a timer on user-initiated login and listens for window focus/blur
 * and document visibility changes to infer whether an auth popup opened.
 */
export function usePopupBlockedGuidance() {
  const [isPopupLikelyBlocked, setIsPopupLikelyBlocked] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  const startDetection = useCallback(() => {
    setIsDetecting(true);
    setIsPopupLikelyBlocked(false);

    let windowChanged = false;

    const handleBlur = () => {
      windowChanged = true;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        windowChanged = true;
      }
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Wait 800ms to see if window blur or visibility change occurred
    const timeoutId = setTimeout(() => {
      if (!windowChanged) {
        setIsPopupLikelyBlocked(true);
      }
      setIsDetecting(false);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, 800);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const reset = useCallback(() => {
    setIsPopupLikelyBlocked(false);
    setIsDetecting(false);
  }, []);

  // Auto-reset when detection completes without blocking
  useEffect(() => {
    if (!isDetecting && !isPopupLikelyBlocked) {
      // Detection completed successfully, no action needed
    }
  }, [isDetecting, isPopupLikelyBlocked]);

  return {
    isPopupLikelyBlocked,
    isDetecting,
    startDetection,
    reset,
  };
}
