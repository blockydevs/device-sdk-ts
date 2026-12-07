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

import { type Address } from "@api/model/Address";
import { CLA } from "@internal/app-binder/constants";

import {
  CASPER_APP_ERRORS,
  CasperAppCommandErrorFactory,
  type CasperErrorCodes,
} from "./utils/casperApplicationErrors";
import { encodeDerivationPath } from "./utils/encodeDerivationPath";

const P1_NO_CHECK_ON_DEVICE = 0x00;
const P1_CHECK_ON_DEVICE = 0x01;

const PUBLIC_KEY_LENGTH = 33;

type GetAddressCommandArgs = {
  readonly derivationPath: string;
  readonly checkOnDevice?: boolean;
};

export class GetAddressCommand
  implements Command<Address, GetAddressCommandArgs, CasperErrorCodes>
{
  readonly name = "GetAddress";

  private readonly errorHelper = new CommandErrorHelper<
    Address,
    CasperErrorCodes
  >(CASPER_APP_ERRORS, CasperAppCommandErrorFactory);

  constructor(private readonly args: GetAddressCommandArgs) {}

  getApdu(): Apdu {
    return new ApduBuilder({
      cla: CLA,
      ins: 0x01,
      p1: this.args.checkOnDevice ? P1_CHECK_ON_DEVICE : P1_NO_CHECK_ON_DEVICE,
      p2: 0x00,
    })
      .addBufferToData(encodeDerivationPath(this.args.derivationPath))
      .build();
  }

  parseResponse(
    apduResponse: ApduResponse,
  ): CommandResult<Address, CasperErrorCodes> {
    return Maybe.fromNullable(
      this.errorHelper.getError(apduResponse),
    ).orDefaultLazy(() => {
      const parser = new ApduParser(apduResponse);
      const publicKey = parser.extractFieldByLength(PUBLIC_KEY_LENGTH);

      if (!publicKey) {
        return CommandResultFactory({
          error: new InvalidStatusWordError("Cannot extract public key"),
        });
      }

      const address = parser.extractFieldByLength(
        parser.getUnparsedRemainingLength(),
      );

      return CommandResultFactory({
        data: {
          publicKey: parser.encodeToHexaString(publicKey),
          address: parser.encodeToString(address),
        },
      });
    });
  }
}
