# Release Checklist

Use this checklist before and after deploying to production to ensure all functionality works correctly.

## Pre-Deployment Checklist

Before deploying to mainnet, verify locally:

- [ ] **Build succeeds** - `dfx deploy` completes without errors
- [ ] **No TypeScript errors** - `pnpm typescript-check` passes
- [ ] **No linting errors** - `pnpm lint` passes
- [ ] **All routes defined** - Check `App.tsx` for complete route tree
- [ ] **Environment variables set** - Backend canister ID available in `.dfx/local/canister_ids.json`
- [ ] **Dependencies up to date** - `pnpm install` completed
- [ ] **Local testing complete** - All features work on localhost

## Deployment Procedure

Follow the steps in `PRODUCTION.md` for complete deployment instructions. Quick reference:

### 1. Prepare for Deployment

- [ ] **Verify identity** - `dfx identity whoami`
- [ ] **Check cycles balance** - `dfx wallet balance --network ic`
- [ ] **Ensure sufficient cycles** - Minimum 2-3 TC recommended

### 2. Deploy Backend

