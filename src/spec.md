# Specification

## Summary
**Goal:** Make the Sonicium Speed Engine Internet Identity sign-in page reliable and informative by handling login failures clearly and ensuring the Internet Identity provider URL is correctly configured at runtime in production.

**Planned changes:**
- Update the Auth/sign-in page UI to display the current Internet Identity login error state in English and provide clear retry guidance/action when login fails.
- Ensure the sign-in button shows a loading state and is disabled while login is in progress to prevent duplicate login attempts.
- Add a frontend runtime environment shim that populates `process.env.II_URL` from a Vite runtime environment variable before any login attempt.
- Introduce a dedicated configuration error code for missing Internet Identity URL (e.g., `MISSING_II_URL`) and update ProductionErrorScreen to show a specific, actionable English message for this case.
- When no Internet Identity URL is configured, fail fast by throwing a ConfigurationError that is handled by the existing AppErrorBoundary and displayed via ProductionErrorScreen.

**User-visible outcome:** Users can attempt to sign in with Internet Identity and, if sign-in fails, see a clear English error with a retry option; if Internet Identity is not configured in production, they see a specific configuration error screen explaining what to fix.
