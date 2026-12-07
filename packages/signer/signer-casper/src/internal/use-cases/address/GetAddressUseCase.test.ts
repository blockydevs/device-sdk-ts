import { vi } from "vitest";

import { type CasperAppBinder } from "@internal/app-binder/CasperAppBinder";

import { GetAddressUseCase } from "./GetAddressUseCase";

const DERIVATION_PATH = "44'/506'/0'/0/0";

const makeUseCase = () => {
  const getAddress = vi.fn().mockReturnValue({});
  const appBinder = { getAddress } as unknown as CasperAppBinder;
  return { getAddress, useCase: new GetAddressUseCase(appBinder) };
};

describe("GetAddressUseCase", () => {
  it("defaults checkOnDevice and skipOpenApp to false", () => {
    // ARRANGE
    const { useCase, getAddress } = makeUseCase();

    // ACT
    useCase.execute(DERIVATION_PATH);

    // ASSERT
    expect(getAddress).toHaveBeenCalledTimes(1);
    expect(getAddress).toHaveBeenCalledWith({
      derivationPath: DERIVATION_PATH,
      checkOnDevice: false,
      skipOpenApp: false,
    });
  });

  it("forwards the given options", () => {
    // ARRANGE
    const { useCase, getAddress } = makeUseCase();

    // ACT
    useCase.execute(DERIVATION_PATH, {
      checkOnDevice: true,
      skipOpenApp: true,
    });

    // ASSERT
    expect(getAddress).toHaveBeenCalledTimes(1);
    expect(getAddress).toHaveBeenCalledWith({
      derivationPath: DERIVATION_PATH,
      checkOnDevice: true,
      skipOpenApp: true,
    });
  });
});
