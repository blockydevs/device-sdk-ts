import {
  ApduResponse,
  CommandResultFactory,
  hexaStringToBuffer,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";

import {
  CasperAppCommandError,
  CasperErrorCodes,
} from "./utils/casperApplicationErrors";
import { GetAddressCommand } from "./GetAddressCommand";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const ENCODED_PATH = "2c000080fa010080000000800000000000000000";
const SUCCESS = new Uint8Array([0x90, 0x00]);

// Device response for 44'/506'/0'/0/0 from the app-casper Zemu tests.
const PUBLIC_KEY =
  "028b2ddbe59976ad2f4138ca46553866de5124d13db4e13611ca751eedde9e0297";
const ADDRESS =
  "02028b2ddbe59976AD2f4138CA46553866De5124d13dB4e13611CA751EeddE9E0297";

const PUBLIC_KEY_BYTES = hexaStringToBuffer(PUBLIC_KEY)!;

const parseResponse = (data: Uint8Array, statusCode = SUCCESS) => {
  return new GetAddressCommand({
    derivationPath: DERIVATION_PATH,
  }).parseResponse(new ApduResponse({ statusCode, data }));
};

describe("GetAddressCommand", () => {
  describe("getApdu", () => {
    it.each([
      { checkOnDevice: undefined, p1: "00" },
      { checkOnDevice: false, p1: "00" },
      { checkOnDevice: true, p1: "01" },
    ])(
      "builds CLA 0x11, INS 0x01, P1 0x$p1 and the path when checkOnDevice is $checkOnDevice",
      ({ checkOnDevice, p1 }) => {
        // ACT
        const apdu = new GetAddressCommand({
          checkOnDevice,
          derivationPath: DERIVATION_PATH,
        }).getApdu();

        // ASSERT
        expect(apdu.getRawApdu()).toStrictEqual(
          hexaStringToBuffer(`1101${p1}0014${ENCODED_PATH}`),
        );
      },
    );

    it("throws when the path does not have 5 elements", () => {
      // ARRANGE
      const command = new GetAddressCommand({ derivationPath: "44'/506'/0'" });

      // ACT & ASSERT
      expect(() => command.getApdu()).toThrow(
        "Casper derivation path must have 5 elements, got 3",
      );
    });
  });

  describe("parseResponse", () => {
    it("parses the 33-byte public key and the ASCII address", () => {
      // ACT
      const result = parseResponse(
        new Uint8Array([
          ...PUBLIC_KEY_BYTES,
          ...new TextEncoder().encode(ADDRESS),
        ]),
      );

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          data: { publicKey: PUBLIC_KEY, address: ADDRESS },
        }),
      );
    });

    it("returns an empty address when the app returns only the public key", () => {
      // ACT
      const result = parseResponse(PUBLIC_KEY_BYTES);

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({ data: { publicKey: PUBLIC_KEY, address: "" } }),
      );
    });

    it("returns an error when the public key is shorter than 33 bytes", () => {
      // ACT
      const result = parseResponse(PUBLIC_KEY_BYTES.slice(0, 32));

      // ASSERT
      expect(result).toStrictEqual(
        CommandResultFactory({
          error: new InvalidStatusWordError("Cannot extract public key"),
        }),
      );
    });

    it("maps an error status word to a CasperAppCommandError", () => {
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
  });
});
