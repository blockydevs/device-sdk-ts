import { Container } from "inversify";

import { appBindingModuleFactory } from "./appBinderModule";
import { appBinderTypes } from "./appBinderTypes";

describe("appBindingModuleFactory", () => {
  it("binds the Casper app binder", () => {
    // ARRANGE
    const container = new Container();

    // ACT
    container.loadSync(appBindingModuleFactory());

    // ASSERT
    expect(container.isBound(appBinderTypes.AppBinding)).toBe(true);
  });
});
