# Signer Casper

This package provides a signer implementation for Casper.

## Installation

```bash
pnpm add @ledgerhq/device-signer-kit-casper
```

## Usage

```typescript
import { SignerCasperBuilder } from "@ledgerhq/device-signer-kit-casper";

const signer = new SignerCasperBuilder({ dmk, sessionId }).build();

const { observable: address } = signer.getAddress("44'/506'/0'/0/0");

const { observable: signature } = signer.signTransaction(
  "44'/506'/0'/0/0",
  transactionBytes,
);
```

## Development

```bash
# Install dependencies
pnpm install

# Build
pnpm build

# Test
pnpm test

# Lint
pnpm lint
```
