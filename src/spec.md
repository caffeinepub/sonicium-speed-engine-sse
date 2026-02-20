# Specification

## Summary
**Goal:** Improve the sign-in page’s Internet Identity failure messaging with clear English guidance, including specific handling for cancelled/interrupt errors and likely popup-blocked login attempts.

**Planned changes:**
- Translate common Internet Identity login failures (e.g., interrupt/cancel such as “UserInterrupt”) into user-friendly English messages and avoid showing raw error strings.
- Add a fallback error message for missing/generic failures that suggests retrying and checking browser popup blockers.
- Add client-side detection for likely popup-blocked login attempts after clicking “Sign in with Internet Identity”, and show targeted guidance when detected.
- Provide a link/button to open the configured Internet Identity provider URL (`process.env.II_URL`) in a new tab for troubleshooting popup-block issues.
- On login failure, show a compact Internet Identity troubleshooting checklist (2–5 items) covering popups, closing the identity window, and refreshing/back during login, only when `loginError` is present.
- Preserve existing button behavior (“Signing in...” during login; “Try Again” on error).

**User-visible outcome:** When Internet Identity sign-in fails or is interrupted, users see clear English explanations and a short checklist to fix common issues (including popup blocking), plus a direct way to open the identity provider URL in a new tab to confirm it loads and adjust settings.
