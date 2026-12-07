import { Container } from "inversify";

import { addressModuleFactory } from "./addressModule";
import { addressTypes } from "./addressTypes";

describe("addressModuleFactory", () => {
  it("binds GetAddressUseCase", () => {
    // ARRANGE
    const container = new Container();

    // ACT
    container.loadSync(addressModuleFactory());

    // ASSERT
    expect(container.isBound(addressTypes.GetAddressUseCase)).toBe(true);
  });
});
