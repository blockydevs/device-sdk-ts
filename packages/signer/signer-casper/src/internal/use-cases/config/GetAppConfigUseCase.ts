import { inject, injectable } from "inversify";

import { type GetAppConfigDAReturnType } from "@api/app-binder/GetAppConfigDeviceActionTypes";
import { CasperAppBinder } from "@internal/app-binder/CasperAppBinder";
import { appBinderTypes } from "@internal/app-binder/di/appBinderTypes";

@injectable()
export class GetAppConfigUseCase {
  private readonly _appBinder: CasperAppBinder;

  constructor(@inject(appBinderTypes.AppBinding) appBinder: CasperAppBinder) {
    this._appBinder = appBinder;
  }

  execute(): GetAppConfigDAReturnType {
    return this._appBinder.getAppConfig({
      skipOpenApp: false,
    });
  }
}
