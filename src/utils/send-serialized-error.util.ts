import type { ISerializedKitError } from "http-error-kit";
import type { IKitOakContext } from "../interfaces";

/**
 * Writes the response `serializeKitError` built onto `ctx.response`: its
 * status, headers, content type (`application/problem+json` under Problem
 * Details) and JSON body. Headers set earlier in the request (CORS, for
 * example) are kept.
 *
 * @param {IKitOakContext} ctx - The Oak context.
 * @param {ISerializedKitError} out - The serialized error.
 * @returns {void} Does not return a value.
 */
export const sendSerializedError = (
  ctx: IKitOakContext,
  out: ISerializedKitError,
): void => {
  const { response } = ctx;
  for (const [name, value] of Object.entries(out.headers)) {
    response.headers?.set(name, value);
  }
  response.headers?.set("Content-Type", out.contentType);
  response.status = out.status;
  response.body = JSON.stringify(out.body);
};
