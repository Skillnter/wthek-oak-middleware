/**
 * The parts of an Oak `Context` the middleware uses. Written as a structural
 * type, so Oak's `Context` matches it without this package depending on Oak.
 *
 * @example
 * ```typescript
 * import type { IKitOakContext } from "@wthek/oak-middleware";
 *
 * const logStatus = (ctx: IKitOakContext) => console.log(ctx.response.status);
 * ```
 */
export interface IKitOakContext {
  /** The incoming request. The not-found handler reads its path. */
  request?: {
    /** The parsed request URL. */
    url: {
      /** The path, without the query string. */
      pathname: string;
    };
  };
  /** The response being built. */
  response: {
    /** HTTP status code. */
    status: number;
    /** Response body. */
    body: unknown;
    /**
     * `false` once Oak has sent the response (or handed it over, for example
     * to server-sent events). Nothing can be written after that.
     */
    readonly writable?: boolean;
    /** Response headers. */
    headers?: {
      // eslint-disable-next-line no-unused-vars
      set: (name: string, value: string) => void;
    };
  };
}

/**
 * Configuration options for `KitOakMiddleware`.
 *
 * @example
 * ```typescript
 * import type { IKitOakMiddlewareOptions } from "@wthek/oak-middleware";
 *
 * const options: IKitOakMiddlewareOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitOakMiddlewareOptions {
  /**
   * Logs every error the middleware catches: with `console.error` for `true`,
   * or with your function.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, ctx: IKitOakContext) => void);

  /**
   * Also answers errors that aren't kit errors, in the kit format. An `Error`
   * with a 4xx `status` (such as Oak's own `HttpError` from `ctx.throw(400)`,
   * `ctx.assert` or a bad JSON body) keeps its status, and its message when it
   * has `expose: true`. Everything else becomes a 500 that never shows the
   * error's message.
   *
   * When `false`, those errors are rethrown and Oak answers them itself.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}
