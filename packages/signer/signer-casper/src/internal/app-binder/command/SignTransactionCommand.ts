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
import { Just, Maybe, Nothing } from "purify-ts";

import { type Signature } from "@api/model/Signature";
import { CLA } from "@internal/app-binder/constants";

import {
  CASPER_APP_ERRORS,
  CasperAppCommandErrorFactory,
  CasperErrorCodes,
} from "./utils/casperApplicationErrors";
import { encodeDerivationPath } from "./utils/encodeDerivationPath";

const P1_INIT = 0x00;
const P1_ADD = 0x01;
const P1_LAST = 0x02;

const SIGNATURE_R_LENGTH = 32;
const SIGNATURE_RS_LENGTH = 64;

type SignTransactionCommandArgs =
  | { readonly derivationPath: string }
  | { readonly chunk: Uint8Array; readonly isLastChunk: boolean };

export class SignTransactionCommand
  implements
    Command<Maybe<Signature>, SignTransactionCommandArgs, CasperErrorCodes>
{
  readonly name: string = "SignTransaction";

  protected readonly ins: number = 0x02;

  private readonly errorHelper = new CommandErrorHelper<
    Maybe<Signature>,
    CasperErrorCodes
  >(CASPER_APP_ERRORS, CasperAppCommandErrorFactory);

  constructor(private readonly args: SignTransactionCommandArgs) {}

  getApdu(): Apdu {
    const { args } = this;

    if ("derivationPath" in args) {
      return this.buildApdu(P1_INIT, encodeDerivationPath(args.derivationPath));
    }

    return this.buildApdu(args.isLastChunk ? P1_LAST : P1_ADD, args.chunk);
  }

  parseResponse(
    apduResponse: ApduResponse,
  ): CommandResult<Maybe<Signature>, CasperErrorCodes> {
    return Maybe.fromNullable(this.getDataInvalidError(apduResponse))
      .alt(Maybe.fromNullable(this.errorHelper.getError(apduResponse)))
      .orDefaultLazy(() => {
        const parser = new ApduParser(apduResponse);

        const isInitOrAddResponse = parser.getUnparsedRemainingLength() === 0;
        if (isInitOrAddResponse) {
          return CommandResultFactory({ data: Nothing });
        }

        const rs = parser.extractFieldByLength(SIGNATURE_RS_LENGTH);
        const v = parser.extract8BitUInt();

        if (!rs || typeof v !== "number") {
          return CommandResultFactory({
            error: new InvalidStatusWordError("Signature is malformed"),
          });
        }

        return CommandResultFactory({
          data: Just({
            r: parser.encodeToHexaString(rs.slice(0, SIGNATURE_R_LENGTH)),
            s: parser.encodeToHexaString(rs.slice(SIGNATURE_R_LENGTH)),
            v,
          }),
        });
      });
  }

  // The app writes the reason of a parse failure as ASCII text before the DATA_INVALID status word.
  private getDataInvalidError(
    apduResponse: ApduResponse,
  ): CommandResult<Maybe<Signature>, CasperErrorCodes> | undefined {
    const parser = new ApduParser(apduResponse);
    const statusWord = parser.encodeToHexaString(apduResponse.statusCode);

    if (
      statusWord !== CasperErrorCodes.DATA_INVALID ||
      apduResponse.data.length === 0
    ) {
      return undefined;
    }

    const { message } = CASPER_APP_ERRORS[CasperErrorCodes.DATA_INVALID];
    const reason = parser.encodeToString(apduResponse.data);

    return CommandResultFactory({
      error: CasperAppCommandErrorFactory({
        errorCode: CasperErrorCodes.DATA_INVALID,
        message: `${message}: ${reason}`,
      }),
    });
  }

  private buildApdu(p1: number, data: Uint8Array): Apdu {
    return new ApduBuilder({ cla: CLA, ins: this.ins, p1, p2: 0x00 })
      .addBufferToData(data)
      .build();
  }
}
