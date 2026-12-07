import {
  type Apdu,
  type ApduResponse,
  type Command,
  type CommandResult,
} from "@ledgerhq/device-management-kit";

import { type Address } from "@api/model/Address";

import { type CasperErrorCodes } from "./utils/casperApplicationErrors";

type GetAddressCommandArgs = {
  readonly derivationPath: string;
  readonly checkOnDevice?: boolean;
};

export class GetAddressCommand
  implements Command<Address, GetAddressCommandArgs, CasperErrorCodes>
{
  readonly name = "GetAddress";

  constructor(private readonly args: GetAddressCommandArgs) {}

  getApdu(): Apdu {
    void this.args;
    throw new Error("GetAddressCommand.getApdu() not implemented");
  }

  parseResponse(
    _apduResponse: ApduResponse,
  ): CommandResult<Address, CasperErrorCodes> {
    throw new Error("GetAddressCommand.parseResponse() not implemented");
  }
}
