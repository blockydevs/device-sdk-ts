import { hexaStringToBuffer } from "@ledgerhq/device-management-kit";

import { encodeDerivationPath } from "./encodeDerivationPath";

describe("encodeDerivationPath", () => {
  it.each([
    ["44'/506'/0'/0/0", "2c000080fa0100800000008000000000" + "00000000"],
    ["44'/506'/3'/1/258", "2c000080fa0100800300008001000000" + "02010000"],
  ])("encodes %s as five little-endian uint32", (derivationPath, expected) => {
    // ACT
    const encoded = encodeDerivationPath(derivationPath);

    // ASSERT
    expect(encoded).toStrictEqual(hexaStringToBuffer(expected));
  });

  it.each([
    ["44'/506'/0'/0", 4],
    ["44'/506'/0'/0/0/0", 6],
  ])("throws when the path %s has %i elements", (derivationPath, elements) => {
    // ACT & ASSERT
    expect(() => encodeDerivationPath(derivationPath)).toThrow(
      `Casper derivation path must have 5 elements, got ${elements}`,
    );
  });
});
