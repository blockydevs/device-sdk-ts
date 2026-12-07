import {
  type Apdu,
  ApduBuilder,
  ApduParser,
  type ApduResponse,
  type Command,
  type CommandResult,
  CommandResultFactory,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";
import { CommandErrorHelper } from "@ledgerhq/signer-utils";
import { Maybe } from "purify-ts";

import { type AppConfig } from "@api/model/AppConfig";
import { CLA } from "@internal/app-binder/constants";

import {
  CASPER_APP_ERRORS,
  CasperAppCommandErrorFactory,
  type CasperErrorCodes,
} from "./utils/casperApplicationErrors";

const VERSION_FIELDS_LENGTH = 5;

export class GetVersionCommand
  implements Command<AppConfig, void, CasperErrorCodes>
{
  readonly name = "GetVersion";

  private readonly errorHelper = new CommandErrorHelper<
    AppConfig,
    CasperErrorCodes
  >(CASPER_APP_ERRORS, CasperAppCommandErrorFactory);

  getApdu(): Apdu {
    return new ApduBuilder({ cla: CLA, ins: 0x00, p1: 0x00, p2: 0x00 }).build();
  }

  parseResponse(
    apduResponse: ApduResponse,
  ): CommandResult<AppConfig, CasperErrorCodes> {
    return Maybe.fromNullable(
      this.errorHelper.getError(apduResponse),
    ).orDefaultLazy(() => {
      const parser = new ApduParser(apduResponse);
      const fields = parser.extractFieldByLength(VERSION_FIELDS_LENGTH);

      if (!fields) {
        return CommandResultFactory({
          error: new InvalidStatusWordError("Cannot extract version"),
        });
      }

      const [testMode, major, minor, patch, locked] = fields;

      return CommandResultFactory({
        data: {
          version: [major, minor, patch].join("."),
          testMode: testMode !== 0,
          locked: locked !== 0,
        },
      });
    });
  }
}
