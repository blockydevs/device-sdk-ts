import {
  type Apdu,
  ApduBuilder,
  type ApduBuilderArgs,
  type ApduResponse,
  type Command,
  type CommandResult,
  CommandResultFactory,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";
import { CommandErrorHelper } from "@ledgerhq/signer-utils";
import { Maybe } from "purify-ts";

import { HederaInvalidInputError } from "@api/model/HederaInvalidInputError";
import { type Signature } from "@api/model/Signature";
import {
  HEDERA_CLA,
  INS,
  MAX_TRANSACTION_LENGTH,
  P1,
  P2_DEFAULT,
} from "@internal/app-binder/command/utils/apduHeaderUtils";
import { encodeKeyIndex } from "@internal/app-binder/command/utils/apduUtils";

import {
  HEDERA_APP_ERRORS,
  HederaAppCommandErrorFactory,
  type HederaErrorCodes,
} from "./utils/hederaApplicationErrors";

const SIGNATURE_LENGTH = 64;

export type SignTransactionCommandArgs = {
  readonly keyIndex: number;
  readonly transactionBody: Uint8Array;
};

export type SignTransactionCommandResponse = Signature;

export class SignTransactionCommand
  implements
    Command<
      SignTransactionCommandResponse,
      SignTransactionCommandArgs,
      HederaErrorCodes
    >
{
  readonly name = "SignTransaction";
  private readonly errorHelper = new CommandErrorHelper<
    SignTransactionCommandResponse,
    HederaErrorCodes
  >(HEDERA_APP_ERRORS, HederaAppCommandErrorFactory);

  constructor(readonly args: SignTransactionCommandArgs) {}

  getApdu(): Apdu {
    const { keyIndex, transactionBody } = this.args;
    if (transactionBody.length > MAX_TRANSACTION_LENGTH) {
      throw new HederaInvalidInputError(
        "TRANSACTION_SIZE",
        `Hedera transaction is ${transactionBody.length} bytes, the device accepts at most ${MAX_TRANSACTION_LENGTH}`,
      );
    }
    const signTransactionArgs: ApduBuilderArgs = {
      cla: HEDERA_CLA,
      ins: INS.SIGN_TRANSACTION,
      p1: P1.DEFAULT,
      p2: P2_DEFAULT,
    };
    return new ApduBuilder(signTransactionArgs)
      .addBufferToData(encodeKeyIndex(keyIndex))
      .addBufferToData(transactionBody)
      .build();
  }

  parseResponse(
    response: ApduResponse,
  ): CommandResult<SignTransactionCommandResponse, HederaErrorCodes> {
    return Maybe.fromNullable(
      this.errorHelper.getError(response),
    ).orDefaultLazy(() => {
      if (response.data.length !== SIGNATURE_LENGTH) {
        return CommandResultFactory({
          error: new InvalidStatusWordError("Cannot extract signature"),
        });
      }

      return CommandResultFactory({ data: Uint8Array.from(response.data) });
    });
  }
}
