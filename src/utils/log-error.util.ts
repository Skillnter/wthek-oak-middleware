import type { IKitOakContext, IKitOakMiddlewareOptions } from "../interfaces";

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {unknown} error - The error the middleware caught.
 * @param {IKitOakContext} ctx - The Oak context.
 * @param {IKitOakMiddlewareOptions["log"]} log - The `log` option.
 * @returns {void} Does not return a value.
 */
export const logError = (
  error: unknown,
  ctx: IKitOakContext,
  log: IKitOakMiddlewareOptions["log"],
): void => {
  if (typeof log === "function") {
    log(error, ctx);
  } else if (log) {
    console.error(error);
  }
};
