import { DerivationPathUtils } from "@ledgerhq/signer-utils";

const PATH_ELEMENTS = 5;

export const encodeDerivationPath = (derivationPath: string): Uint8Array => {
  const path = DerivationPathUtils.splitPath(derivationPath);

  if (path.length !== PATH_ELEMENTS) {
    throw new Error(
      `Casper derivation path must have ${PATH_ELEMENTS} elements, got ${path.length}`,
    );
  }

  const view = new DataView(new ArrayBuffer(PATH_ELEMENTS * 4));
  path.forEach((element, i) => view.setUint32(i * 4, element, true));

  return new Uint8Array(view.buffer);
};
