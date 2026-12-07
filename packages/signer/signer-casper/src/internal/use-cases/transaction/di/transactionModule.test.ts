import { Container } from "inversify";

import { transactionModuleFactory } from "./transactionModule";
import { transactionTypes } from "./transactionTypes";

describe("transactionModuleFactory", () => {
  it("binds SignTransactionUseCase", () => {
    // ARRANGE
    const container = new Container();

    // ACT
    container.loadSync(transactionModuleFactory());

    // ASSERT
    expect(container.isBound(transactionTypes.SignTransactionUseCase)).toBe(
      true,
    );
  });
});
