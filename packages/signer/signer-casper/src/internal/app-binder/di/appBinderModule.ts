import { ContainerModule } from "inversify";

import { CasperAppBinder } from "@internal/app-binder/CasperAppBinder";
import { appBinderTypes } from "@internal/app-binder/di/appBinderTypes";

export const appBindingModuleFactory = () =>
  new ContainerModule(({ bind }) => {
    bind(appBinderTypes.AppBinding).to(CasperAppBinder);
  });
