/**
 * User-friendly error message translations
 * Converts technical errors into friendly, actionable messages
 */

export function getUserFriendlyError(error: string | null | undefined): string {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  const errorLower = error.toLowerCase();

  // Authentication errors
  if (errorLower.includes('invalid login') || errorLower.includes('invalid credentials')) {
    return 'The email or password you entered is incorrect. Please try again.';
  }

  if (errorLower.includes('email not confirmed')) {
    return 'Please check your email and click the confirmation link to activate your account.';
  }

  if (errorLower.includes('user already registered')) {
    return 'An account with this email already exists. Please sign in instead.';
  }

  if (errorLower.includes('password')) {
    if (errorLower.includes('too short')) {
      return 'Password must be at least 6 characters long.';
    }
    if (errorLower.includes('weak')) {
      return 'Please choose a stronger password.';
    }
    return 'There was an issue with your password. Please try again.';
  }

  if (errorLower.includes('unauthorized') || errorLower.includes('not authenticated')) {
    return 'Please sign in to continue.';
  }

  if (errorLower.includes('forbidden') || errorLower.includes('permission denied')) {
    return "You don't have permission to do this. Please sign in.";
  }

  // URL/Validation errors
  if (errorLower.includes('invalid url') || errorLower.includes('url format')) {
    return 'Please enter a valid web address (e.g., https://example.com)';
  }

  if (errorLower.includes('url is required') || errorLower.includes('url required')) {
    return 'Please enter a web address to shorten.';
  }

  // Database/Network errors
  if (errorLower.includes('network') || errorLower.includes('fetch')) {
    return "We're having trouble connecting. Please check your internet and try again.";
  }

  if (errorLower.includes('timeout')) {
    return 'This is taking longer than expected. Please try again in a moment.';
  }

  if (errorLower.includes('duplicate') || errorLower.includes('already exists')) {
    return 'This link already exists. Please try a different one.';
  }

  if (errorLower.includes('constraint') || errorLower.includes('unique')) {
    return "This link is already in use. We're creating a new one for you...";
  }

  if (errorLower.includes('not found')) {
    return "We couldn't find what you're looking for. Please try again.";
  }

  // Generic fallbacks
  if (errorLower.includes('failed') || errorLower.includes('error')) {
    return 'Something went wrong. Please try again in a moment.';
  }

  // Return original if no match, but make it friendlier
  return error.charAt(0).toUpperCase() + error.slice(1).replace(/error|failed|invalid/gi, '');
}
