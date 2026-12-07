import { vi } from "vitest";

import { type CasperAppBinder } from "@internal/app-binder/CasperAppBinder";

import { SignTransactionUseCase } from "./SignTransactionUseCase";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const TRANSACTION = new Uint8Array([0x01, 0x02]);

const makeUseCase = () => {
  const signTransaction = vi.fn().mockReturnValue({});
  const appBinder = { signTransaction } as unknown as CasperAppBinder;
  return { signTransaction, useCase: new SignTransactionUseCase(appBinder) };
};

describe("SignTransactionUseCase", () => {
  it("forwards the path, the transaction and skipOpenApp", () => {
    // ARRANGE
    const { useCase, signTransaction } = makeUseCase();

    // ACT
    useCase.execute(DERIVATION_PATH, TRANSACTION, { skipOpenApp: true });

    // ASSERT
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(signTransaction).toHaveBeenCalledWith({
      derivationPath: DERIVATION_PATH,
      transaction: TRANSACTION,
      skipOpenApp: true,
    });
  });

  it("leaves skipOpenApp undefined without options", () => {
    // ARRANGE
    const { useCase, signTransaction } = makeUseCase();

    // ACT
    useCase.execute(DERIVATION_PATH, TRANSACTION);

    // ASSERT
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(signTransaction).toHaveBeenCalledWith({
      derivationPath: DERIVATION_PATH,
      transaction: TRANSACTION,
      skipOpenApp: undefined,
    });
  });
});
