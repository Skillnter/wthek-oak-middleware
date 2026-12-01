import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import type { IKitOakContext, IKitOakMiddlewareOptions } from "../interfaces";

/**
 * Logs an error caught by `KitOakMiddleware`.
 *
 * @param {unknown} error Caught error value.
 * @param {IKitOakMiddlewareOptions["log"]} log Logger configuration.
 * @param {IKitOakContext} ctx Oak context object.
 */
export function logOakError(
  error: unknown,
  log: IKitOakMiddlewareOptions["log"],
  ctx: IKitOakContext,
): void {
  if (!log) return;
  if (typeof log === "function") {
    log(error, ctx);
  } else {
    console.error(error);
  }
}

/**
 * Checks whether a serialized error payload follows RFC 7807 / 9457 Problem Details.
 *
 * @param {unknown} payload Serialized error payload.
 * @returns {boolean} `true` if `payload` contains `type`, `title`, and `status`.
 */
export function isProblemDetailsPayload(payload: unknown): boolean {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "type" in payload &&
    "title" in payload &&
    "status" in payload
  );
}

/**
 * Writes a `KitHttpError` or `KitGeneralError` onto the Oak `ctx.response`.
 *
 * @param {IKitOakContext} ctx Oak context object.
 * @param {object} error A `KitHttpError` or `KitGeneralError` instance.
 */
export function applyKitOakError(
  ctx: IKitOakContext,
  error: {
    getInputs: () => { statusCode?: unknown } | null | undefined;
    toJSON?: () => unknown;
  },
): void {
  const statusCode =
    (error.getInputs()?.statusCode as number | undefined) ??
    INTERNAL_SERVER_ERROR;
  const payload =
    typeof error.toJSON === "function" ? error.toJSON() : error;

  ctx.response.status = statusCode;
  ctx.response.body = payload;
  ctx.response.headers?.set(
    "Content-Type",
    isProblemDetailsPayload(payload)
      ? "application/problem+json"
      : "application/json",
  );
}

/**
 * Writes a generic masked 500 JSON response onto the Oak `ctx.response`.
 *
 * @param {IKitOakContext} ctx Oak context object.
 */
export function applyUnknownOakError(ctx: IKitOakContext): void {
  ctx.response.status = INTERNAL_SERVER_ERROR;
  ctx.response.body = {
    message: getStatusDescription(INTERNAL_SERVER_ERROR),
    statusCode: INTERNAL_SERVER_ERROR,
  };
  ctx.response.headers?.set("Content-Type", "application/json");
}

