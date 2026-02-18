# Production Deployment Guide

This guide covers deploying the Sonicium Speed Engine (SSE) application to the Internet Computer mainnet.

## Prerequisites

Before deploying to production, ensure you have:

1. **DFX CLI installed** (version 0.15.0 or later)
   ```bash
   dfx --version
   ```

2. **Cycles wallet configured** for mainnet deployment
   ```bash
   dfx identity get-wallet --network ic
   ```
   
   If you don't have a cycles wallet, create one:
   ```bash
   dfx ledger create-canister <principal-id> --amount <amount> --network ic
   dfx identity deploy-wallet <canister-id> --network ic
   ```

3. **Internet Identity** for authentication (automatically available on mainnet at https://identity.ic0.app)

4. **Build dependencies installed**
   ```bash
   cd frontend && pnpm install
   ```

5. **Sufficient cycles** in your wallet (minimum 2-3 TC recommended for initial deployment)

## Deployment Steps

### 1. Configure Your Identity

Ensure you're using the correct dfx identity for deployment:

