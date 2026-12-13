import { NotFoundError } from "http-error-kit";
import type { IKitOakContext } from "../interfaces";

/**
 * Answers requests that nothing downstream answered with a kit
 * `NotFoundError`, so they get the same format as every other error (Problem
 * Details when it's on, with the path as `instance`) instead of Oak's empty
 * 404.
 *
 * Register it right after `KitOakMiddleware` and before your routes. A request
 * counts as unanswered when, after the routes ran, its status is still 404 and
 * it has no body.
 *
 * @returns {Function} Oak middleware `(ctx, next) => Promise<void>`.
 *
 * @example
 * ```typescript
 * app.use(KitOakMiddleware());
 * app.use(KitOakNotFoundHandler());
 * app.use(router.routes());
 * ```
 */
export function KitOakNotFoundHandler<
  TContext extends IKitOakContext & {
    request: { url: { pathname: string } };
  } = IKitOakContext & { request: { url: { pathname: string } } },
>(): (ctx: TContext, next: () => Promise<unknown>) => Promise<void> {
  return async (ctx: TContext, next: () => Promise<unknown>): Promise<void> => {
    await next();
    if (ctx.response.status === 404 && ctx.response.body == null) {
      throw new NotFoundError(undefined, undefined, ctx.request.url.pathname);
    }
  };
}
