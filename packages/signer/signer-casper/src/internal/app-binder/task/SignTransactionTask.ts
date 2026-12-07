import {
  type CommandResult,
  DmkResultFactory,
  type InternalApi,
  InvalidArgumentError,
  InvalidStatusWordError,
  isSuccessCommandResult,
} from "@ledgerhq/device-management-kit";
import { type Maybe, Nothing } from "purify-ts";

import { type Signature } from "@api/model/Signature";
import { SignTransactionCommand } from "@internal/app-binder/command/SignTransactionCommand";
import { type CasperErrorCodes } from "@internal/app-binder/command/utils/casperApplicationErrors";

const CHUNK_SIZE = 250;

type SignTransactionTaskArgs = {
  derivationPath: string;
  transaction: Uint8Array;
};

export class SignTransactionTask {
  constructor(
    private api: InternalApi,
    private args: SignTransactionTaskArgs,
  ) {}

  async run(): Promise<CommandResult<Signature, CasperErrorCodes>> {
    const { derivationPath, transaction } = this.args;

    // INIT without a following chunk leaves the app in the middle of a signing session.
    if (transaction.length === 0) {
      return DmkResultFactory({
        error: new InvalidArgumentError("Transaction is empty"),
      });
    }

    const initResult = await this.api.sendCommand(
      new SignTransactionCommand({ derivationPath }),
    );
    if (!isSuccessCommandResult(initResult)) return initResult;

    let signature: Maybe<Signature> = Nothing;
    for (let offset = 0; offset < transaction.length; offset += CHUNK_SIZE) {
      const isLastChunk = offset + CHUNK_SIZE >= transaction.length;
      const result = await this.api.sendCommand(
        new SignTransactionCommand({
          isLastChunk,
          chunk: transaction.slice(offset, offset + CHUNK_SIZE),
        }),
      );
      if (!isSuccessCommandResult(result)) return result;

      signature = result.data;
    }

    return signature.mapOrDefault(
      (data) => DmkResultFactory({ data }),
      DmkResultFactory({
        error: new InvalidStatusWordError("No signature returned"),
      }),
    );
  }
}
