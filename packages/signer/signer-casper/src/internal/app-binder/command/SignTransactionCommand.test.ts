import {
  ApduResponse,
  CommandResultFactory,
  hexaStringToBuffer,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";
import { Just, Nothing } from "purify-ts";

import {
  CasperAppCommandError,
  CasperErrorCodes,
} from "./utils/casperApplicationErrors";
import { SignTransactionCommand } from "./SignTransactionCommand";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const ENCODED_PATH = "2c000080fa010080000000800000000000000000";
const SUCCESS = new Uint8Array([0x90, 0x00]);

const R = "11".repeat(32);
const S = "22".repeat(32);
const DER = "3006020101020102";

const parseResponse = (data: Uint8Array, statusCode = SUCCESS) => {
  return new SignTransactionCommand({
    chunk: new Uint8Array([0x01]),
    isLastChunk: true,
  }).parseResponse(new ApduResponse({ statusCode, data }));
};

describe("SignTransactionCommand", () => {
  describe("getApdu", () => {
    it("builds the INIT chunk with the path alone", () => {
      // ACT
      const apdu = new SignTransactionCommand({
        derivationPath: DERIVATION_PATH,
      }).getApdu();

      // ASSERT
      expect(apdu.getRawApdu()).toStrictEqual(
        hexaStringToBuffer(`1102000014${ENCODED_PATH}`),
      );
    });

    it.each([
      { name: "ADD", isLastChunk: false, header: "1102010004" },
      { name: "LAST", isLastChunk: true, header: "1102020004" },
    ])(
      "builds the $name chunk with the transaction bytes",
      ({ isLastChunk, header }) => {
        // ACT
        const apdu = new SignTransactionCommand({
          isLastChunk,
          chunk: new Uint8Array([0xde, 0xad, 0xbe, 0xef]),
        }).getApdu();

        // ASSERT
        expect(apdu.getRawApdu()).toStrictEqual(
          hexaStringToBuffer(`${header}deadbeef`),
        );
      },
    );

    it("throws when the path of the INIT chunk does not have 5 elements", () => {
      // ARRANGE
      const command = new SignTransactionCommand({
        derivationPath: "44'/506'/0'",
      });

      // ACT & ASSERT
      expect(() => command.getApdu()).toThrow(
        "Casper derivation path must have 5 elements, got 3",
      );
    });
  });

  describe("parseResponse", () => {
    it("returns Nothing when the response has no data", () => {
      // ACT
      const result = parseResponse(new Uint8Array());

      // ASSERT
      expect(result).toStrictEqual(CommandResultFactory({ data: Nothing }));
    });

    it("parses r, s and v from the first 65 bytes and ignores the DER signature", () => {
      // ACT
      const result = parseResponse(hexaStringToBuffer(`${R}${S}01${DER}`)!);

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({ data: Just({ r: R, s: S, v: 1 }) }),
      );
    });

    it("returns an error when the signature is shorter than 65 bytes", () => {
      // ACT
      const result = parseResponse(hexaStringToBuffer(`${R}${S}`)!);

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new InvalidStatusWordError("Signature is malformed"),
        }),
      );
    });

    it("returns an error when the response is shorter than r and s", () => {
      // ACT
      const result = parseResponse(new Uint8Array(10).fill(0x11));

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new InvalidStatusWordError("Signature is malformed"),
        }),
      );
    });

    it("adds the reason text of the app to the message of a DATA_INVALID error", () => {
      // ACT
      const result = parseResponse(
        new TextEncoder().encode("Unexpected buffer end"),
        new Uint8Array([0x69, 0x84]),
      );

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new CasperAppCommandError({
            errorCode: CasperErrorCodes.DATA_INVALID,
            message: "Data is invalid: Unexpected buffer end",
          }),
        }),
      );
    });

    it("keeps the message of a DATA_INVALID error that has no reason text", () => {
      // ACT
      const result = parseResponse(
        new Uint8Array(),
        new Uint8Array([0x69, 0x84]),
      );

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new CasperAppCommandError({
            errorCode: CasperErrorCodes.DATA_INVALID,
            message: "Data is invalid",
          }),
        }),
      );
    });

    it("maps an error status word to a CasperAppCommandError", () => {
      // ACT
      const result = parseResponse(
        new Uint8Array(),
        new Uint8Array([0x69, 0x86]),
      );

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new CasperAppCommandError({
            errorCode: CasperErrorCodes.COMMAND_NOT_ALLOWED,
            message: "Command not allowed",
          }),
        }),
      );
    });
  });
});
