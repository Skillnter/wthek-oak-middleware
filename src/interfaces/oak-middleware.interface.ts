/**
 * Minimal structural Oak Context interface compatible with `@oak/oak` in Deno and Node.js.
 *
 * @example
 * ```typescript
 * import type { IKitOakContext } from "@wthek/oak-middleware";
 *
 * const logCtx = (ctx: IKitOakContext) => console.log(ctx.response.status);
 * ```
 */
export interface IKitOakContext {
  /** Oak mutable response object. */
  response: {
    /** HTTP status code. */
    status: number;
    /** Response payload body. */
    body: unknown;
    /** Optional response headers setter. */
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
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, ctx: IKitOakContext) => void);

  /**
   * If `true`, catches non-Kit errors and sets a structured 500 JSON response.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}

