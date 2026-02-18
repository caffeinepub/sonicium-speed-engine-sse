import { ConfigurationError } from './errors';

/**
 * Runtime validator for Internet Identity URL configuration.
 * Ensures process.env.II_URL is properly set before authentication attempts.
 * Throws ConfigurationError with MISSING_II_URL code if misconfigured.
 */
export function validateInternetIdentityUrl(): void {
  // Check if II_URL is present in process.env
  const iiUrl = (typeof process !== 'undefined' && process.env?.II_URL) || '';

  if (!iiUrl || iiUrl.trim() === '') {
    throw new ConfigurationError(
      'Internet Identity URL is not configured. Missing II_URL environment variable.',
      'Internet Identity authentication is not properly configured. Please contact the application administrator.',
      'MISSING_II_URL'
    );
  }

  // Validate that it looks like a URL
  try {
    new URL(iiUrl);
  } catch {
    throw new ConfigurationError(
      `Invalid Internet Identity URL format: ${iiUrl}`,
      'Internet Identity authentication is misconfigured. Please contact the application administrator.',
      'MISSING_II_URL'
    );
  }
}
