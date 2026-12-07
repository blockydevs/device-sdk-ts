import {
  ApduResponse,
  CommandResultFactory,
  hexaStringToBuffer,
} from "@ledgerhq/device-management-kit";
import { CommandErrorHelper } from "@ledgerhq/signer-utils";

import {
  CASPER_APP_ERRORS,
  CasperAppCommandError,
  CasperAppCommandErrorFactory,
  type CasperErrorCodes,
} from "./casperApplicationErrors";

const errorHelper = new CommandErrorHelper<void, CasperErrorCodes>(
  CASPER_APP_ERRORS,
  CasperAppCommandErrorFactory,
);

describe("casperApplicationErrors", () => {
  it.each([
    ["6400", "Execution error"],
    ["6700", "Wrong length"],
    ["6982", "Empty buffer"],
    ["6983", "Output buffer too small"],
    ["6984", "Data is invalid"],
    ["6985", "Conditions not satisfied"],
    ["6986", "Command not allowed"],
    ["6987", "Tx not initialized"],
    ["6a80", "Bad key handle"],
    ["6b00", "P1 or P2 invalid"],
    ["6d00", "INS not supported"],
    ["6e00", "CLA not supported"],
    ["6f00", "Unknown error"],
    ["6f01", "Sign/verify error"],
    ["9001", "Busy"],
  ])("maps the status word %s to '%s'", (statusWord, message) => {
    // ACT
    const result = errorHelper.getError(
      new ApduResponse({
        statusCode: hexaStringToBuffer(statusWord)!,
        data: new Uint8Array(),
      }),
    );

    // ASSERT
    expect(result).toStrictEqual(
      CommandResultFactory({
        error: new CasperAppCommandError({
          message,
          errorCode: statusWord as CasperErrorCodes,
        }),
      }),
    );
  });

  it("tags the error as CasperAppCommandError", () => {
    // ACT
    const error = CasperAppCommandErrorFactory({
      errorCode: "6984" as CasperErrorCodes,
      message: "Data is invalid",
    });

    // ASSERT
    expect(error._tag).toBe("CasperAppCommandError");
  });
});
