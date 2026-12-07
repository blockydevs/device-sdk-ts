import {
  ApduResponse,
  CommandResultFactory,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";

import {
  CasperAppCommandError,
  CasperErrorCodes,
} from "./utils/casperApplicationErrors";
import { GetVersionCommand } from "./GetVersionCommand";

const SUCCESS = new Uint8Array([0x90, 0x00]);
const TARGET_ID = [0x33, 0x10, 0x00, 0x04];

const command = new GetVersionCommand();

describe("GetVersionCommand", () => {
  it("builds CLA 0x11, INS 0x00 without data", () => {
    // ACT
    const apdu = command.getApdu();

    // ASSERT
    expect(apdu.getRawApdu()).toStrictEqual(
      new Uint8Array([0x11, 0x00, 0x00, 0x00, 0x00]),
    );
  });

  it("parses the version of an unlocked release app", () => {
    // ACT
    const result = command.parseResponse(
      new ApduResponse({
        statusCode: SUCCESS,
        data: new Uint8Array([0x00, 3, 1, 9, 0x00, ...TARGET_ID]),
      }),
    );

    // ASSERT
    expect(result).toStrictEqual(
      CommandResultFactory({
        data: { version: "3.1.9", testMode: false, locked: false },
      }),
    );
  });

  it("parses the test mode and the locked flags", () => {
    // ACT
    const result = command.parseResponse(
      new ApduResponse({
        statusCode: SUCCESS,
        data: new Uint8Array([0xff, 3, 1, 9, 0x01, ...TARGET_ID]),
      }),
    );

    // ASSERT
    expect(result).toStrictEqual(
      CommandResultFactory({
        data: { version: "3.1.9", testMode: true, locked: true },
      }),
    );
  });

  it("returns an error when the response is too short", () => {
    // ACT
    const result = command.parseResponse(
      new ApduResponse({
        statusCode: SUCCESS,
        data: new Uint8Array([0x00, 3, 1, 9]),
      }),
    );

    // ASSERT
    expect(result).toStrictEqual(
      CommandResultFactory({
        error: new InvalidStatusWordError("Cannot extract version"),
      }),
    );
  });

  it("maps an error status word to a CasperAppCommandError", () => {
    // ACT
    const result = command.parseResponse(
      new ApduResponse({
        statusCode: new Uint8Array([0x6e, 0x00]),
        data: new Uint8Array(),
      }),
    );

    // ASSERT
    expect(result).toStrictEqual(
      CommandResultFactory({
        error: new CasperAppCommandError({
          errorCode: CasperErrorCodes.CLA_NOT_SUPPORTED,
          message: "CLA not supported",
        }),
      }),
    );
  });
});
