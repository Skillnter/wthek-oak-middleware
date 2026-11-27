import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import type { IKitOakContext, IKitOakMiddlewareOptions } from "../interfaces";
import {
  logOakError,
  applyKitOakError,
  applyUnknownOakError,
} from "../utils";

/**
 * Oak middleware `(ctx, next) => Promise<void>` for `http-error-kit`.
 * Register before routes with `app.use(KitOakMiddleware(...))`.
 *
 * @param {IKitOakMiddlewareOptions} [options] Optional middleware configuration.
 * @returns {Function} Oak-compatible async middleware function.
 *
 * @example
 * ```typescript
 * import { Application } from "jsr:@oak/oak";
 * import { KitOakMiddleware } from "npm:@wthek/oak-middleware";
 *
 * const app = new Application();
 * app.use(KitOakMiddleware({ log: true, handleUnknownErrors: true }));
 * ```
 */
export function KitOakMiddleware<
  TContext extends IKitOakContext = IKitOakContext,
>(
  options?: IKitOakMiddlewareOptions,
): (ctx: TContext, next: () => Promise<unknown>) => Promise<void> {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return async (ctx: TContext, next: () => Promise<unknown>): Promise<void> => {
    try {
      await next();
    } catch (error) {
      logOakError(error, log, ctx);

      if (isKitHttpError(error) || isKitGeneralError(error)) {
        applyKitOakError(ctx, error);
        return;
      }

      if (!handleUnknownErrors) {
        throw error;
      }

      applyUnknownOakError(ctx);
    }
  };
}
