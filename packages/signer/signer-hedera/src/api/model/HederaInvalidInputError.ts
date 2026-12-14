import { type DmkError } from "@ledgerhq/device-management-kit";

export type HederaInvalidInputReason = "KEY_INDEX" | "TRANSACTION_SIZE";

/** The Hedera app cannot accept the input, so nothing is sent to the device. */
export class HederaInvalidInputError implements DmkError {
  readonly _tag = "HederaInvalidInputError";
  readonly originalError: Error;

  constructor(
    readonly reason: HederaInvalidInputReason,
    detail: string,
  ) {
    this.originalError = new Error(detail);
  }
}
