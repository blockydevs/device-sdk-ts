import {
  type CommandResult,
  type InternalApi,
} from "@ledgerhq/device-management-kit";

import { type Signature } from "@api/model/Signature";
import { SignTransactionCommand } from "@internal/app-binder/command/SignTransactionCommand";
import { type CasperErrorCodes } from "@internal/app-binder/command/utils/casperApplicationErrors";

type SignTransactionTaskArgs = {
  derivationPath: string;
  transaction: Uint8Array;
};

export class SignTransactionTask {
  constructor(
    private api: InternalApi,
    private args: SignTransactionTaskArgs,
  ) {}

  run(): Promise<CommandResult<Signature, CasperErrorCodes>> {
    return this.api.sendCommand(
      new SignTransactionCommand({
        derivationPath: this.args.derivationPath,
        transaction: this.args.transaction,
      }),
    );
  }
}
