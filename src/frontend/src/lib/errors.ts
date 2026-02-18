/**
 * Custom error class for configuration issues that should be shown to users.
 * Used for production deployment and connection errors.
 */
export class ConfigurationError extends Error {
  public readonly code: string;
  public readonly userMessage: string;

  constructor(
    message: string,
    userMessage: string,
    code: 'MISSING_CANISTER_ID' | 'CANISTER_NOT_FOUND' | 'NETWORK_ERROR' | 'AUTH_FAILED' | 'UNAUTHORIZED' | 'ACTOR_INIT_FAILED' | 'MISSING_II_URL' | 'UNKNOWN_ERROR'
  ) {
    super(message);
    this.name = 'ConfigurationError';
    this.code = code;
    this.userMessage = userMessage;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ConfigurationError);
    }
  }
}
