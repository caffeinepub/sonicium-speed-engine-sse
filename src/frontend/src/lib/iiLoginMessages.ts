/**
 * Utility to translate Internet Identity login errors into user-friendly English messages.
 */

export interface FriendlyLoginError {
  title: string;
  message: string;
}

/**
 * Maps Internet Identity login errors to user-friendly messages.
 * @param errorMessage - The raw error message from Internet Identity
 * @returns A friendly error object with title and message
 */
export function getFriendlyLoginError(errorMessage?: string): FriendlyLoginError {
  if (!errorMessage) {
    return {
      title: 'Sign In Failed',
      message: 'Unable to complete sign in. Please check that popups are allowed for this site and try again.',
    };
  }

  const lowerMessage = errorMessage.toLowerCase();

  // Check for UserInterrupt or similar cancel/interrupt patterns
  if (
    lowerMessage.includes('userinterrupt') ||
    lowerMessage.includes('user interrupt') ||
    lowerMessage.includes('cancelled') ||
    lowerMessage.includes('canceled') ||
    lowerMessage.includes('closed') ||
    lowerMessage.includes('window closed') ||
    lowerMessage.includes('popup closed')
  ) {
    return {
      title: 'Sign In Cancelled',
      message: 'The sign-in window was closed before authentication completed. Please try again and complete the Internet Identity authentication process.',
    };
  }

  // Check for popup blocked patterns
  if (
    lowerMessage.includes('popup') ||
    lowerMessage.includes('blocked') ||
    lowerMessage.includes('pop-up')
  ) {
    return {
      title: 'Popup Blocked',
      message: 'Your browser blocked the sign-in window. Please allow popups for this site and try again.',
    };
  }

  // Generic fallback
  return {
    title: 'Sign In Failed',
    message: 'Unable to complete sign in. Please ensure popups are allowed, do not close the authentication window, and try again.',
  };
}
