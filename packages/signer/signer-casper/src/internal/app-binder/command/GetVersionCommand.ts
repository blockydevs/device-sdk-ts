import {
  type Apdu,
  type ApduResponse,
  type Command,
  type CommandResult,
} from "@ledgerhq/device-management-kit";

import { type AppConfig } from "@api/model/AppConfig";

import { type CasperErrorCodes } from "./utils/casperApplicationErrors";

export class GetVersionCommand
  implements Command<AppConfig, void, CasperErrorCodes>
{
  readonly name = "GetVersion";

  getApdu(): Apdu {
    throw new Error("GetVersionCommand.getApdu() not implemented");
  }

  parseResponse(
    _apduResponse: ApduResponse,
  ): CommandResult<AppConfig, CasperErrorCodes> {
    throw new Error("GetVersionCommand.parseResponse() not implemented");
  }
}
