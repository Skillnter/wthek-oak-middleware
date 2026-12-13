import { serializeKitError } from "http-error-kit";
import type { IKitOakContext, IKitOakMiddlewareOptions } from "../interfaces";
import { logError, sendSerializedError } from "../utils";

/**
 * Oak middleware that answers `KitHttpError` and `KitGeneralError` with their
 * status, headers and body (Problem Details when it's on). Register it first,
 * so it wraps everything after it.
 *
 * Other errors are rethrown for Oak to answer, unless `handleUnknownErrors` is
 * on. Errors thrown after the response was sent are rethrown too.
 *
 * @param {IKitOakMiddlewareOptions} [options] - Optional configuration.
 * @returns {Function} Oak middleware `(ctx, next) => Promise<void>`.
 *
 * @example
 * ```typescript
 * import { Application } from "@oak/oak";
 * import { KitOakMiddleware } from "@wthek/oak-middleware";
 *
 * const app = new Application();
 * app.use(KitOakMiddleware({ handleUnknownErrors: true }));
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
      logError(error, ctx, log);
      if (ctx.response.writable === false) throw error;
      const out = serializeKitError(error, { handleUnknownErrors });
      if (!out) throw error;
      sendSerializedError(ctx, out);
    }
  };
}
