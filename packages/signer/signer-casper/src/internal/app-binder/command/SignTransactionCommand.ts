import {
  type Apdu,
  type ApduResponse,
  type Command,
  type CommandResult,
} from "@ledgerhq/device-management-kit";

import { type Signature } from "@api/model/Signature";

import { type CasperErrorCodes } from "./utils/casperApplicationErrors";

type SignTransactionCommandArgs = {
  derivationPath: string;
  transaction: Uint8Array;
};

export class SignTransactionCommand
  implements Command<Signature, SignTransactionCommandArgs, CasperErrorCodes>
{
  readonly name = "SignTransaction";

  constructor(private readonly args: SignTransactionCommandArgs) {}

  getApdu(): Apdu {
    void this.args;
    throw new Error("SignTransactionCommand.getApdu() not implemented");
  }

  parseResponse(
    _apduResponse: ApduResponse,
  ): CommandResult<Signature, CasperErrorCodes> {
    throw new Error("SignTransactionCommand.parseResponse() not implemented");
  }
}
