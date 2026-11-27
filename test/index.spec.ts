import {
  KitHttpError,
  KitGeneralError,
  KitHttpErrorConfig,
  problemDetailsFormatter,
} from "http-error-kit";
import { KitOakMiddleware, type IKitOakContext } from "../src";
import {
  logOakError,
  isProblemDetailsPayload,
  applyKitOakError,
  applyUnknownOakError,
} from "../src/utils";

function createMockContext(): IKitOakContext & {
  headersMap: Map<string, string>;
} {
  const headersMap = new Map<string, string>();
  return {
    headersMap,
    response: {
      status: 200,
      body: undefined,
      headers: {
        set: (name: string, value: string) => {
          headersMap.set(name, value);
        },
      },
    },
  };
}

describe("@wthek/oak-middleware", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    KitHttpErrorConfig.configureFormatter(null as any);
  });

  it("passes through when next() resolves without error", async () => {
    const middleware = KitOakMiddleware();
    const ctx = createMockContext();

    await middleware(ctx, async () => {
      ctx.response.status = 200;
      ctx.response.body = { ok: true };
    });

    expect(ctx.response.status).toBe(200);
    expect(ctx.response.body).toEqual({ ok: true });
    expect(typeof logOakError).toBe("function");
    expect(typeof isProblemDetailsPayload).toBe("function");
    expect(typeof applyKitOakError).toBe("function");
    expect(typeof applyUnknownOakError).toBe("function");
  });

  it("catches KitHttpError and sets status, body, and Content-Type (JSON and Problem Details)", async () => {
    const middleware = KitOakMiddleware();
    const ctx = createMockContext();

    await middleware(ctx, async () => {
      throw new KitHttpError(404, "Deno route not found");
    });

    expect(ctx.response.status).toBe(404);
    expect((ctx.response.body as any).message).toBe("Deno route not found");
    expect(ctx.headersMap.get("Content-Type")).toBe("application/json");

    KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
    const ctxProblem = createMockContext();
    await middleware(ctxProblem, async () => {
      throw new KitHttpError(400, "Bad input");
    });
    expect(ctxProblem.headersMap.get("Content-Type")).toBe(
      "application/problem+json",
    );
  });

  it("catches KitGeneralError and handles missing getInputs/toJSON/headers", async () => {
    const middleware = KitOakMiddleware();
    const ctx = createMockContext();

    await middleware(ctx, async () => {
      throw new KitGeneralError(403, "Forbidden");
    });

    expect(ctx.response.status).toBe(403);
    expect((ctx.response.body as any).message).toBe("Forbidden");

    const fallbackErr = new KitGeneralError(500, "Fallback");
    (fallbackErr as any).getInputs = () => undefined;
    (fallbackErr as any).toJSON = undefined;
    const ctxNoHeaders: IKitOakContext = {
      response: { status: 200, body: undefined },
    };
    await middleware(ctxNoHeaders, async () => {
      throw fallbackErr;
    });
    expect(ctxNoHeaders.response.status).toBe(500);
    expect(ctxNoHeaders.response.body).toBe(fallbackErr);
  });

  it("masks unknown errors when handleUnknownErrors is true and logs (fn & boolean)", async () => {
    const logSpy = jest.fn();
    const middleware = KitOakMiddleware({
      log: logSpy,
      handleUnknownErrors: true,
    });
    const ctx = createMockContext();

    await middleware(ctx, async () => {
      throw new Error("Internal secret");
    });

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(ctx.response.status).toBe(500);
    expect((ctx.response.body as any).statusCode).toBe(500);

    const boolMiddleware = KitOakMiddleware({
      log: true,
      handleUnknownErrors: true,
    });
    const ctxNoHeaders: IKitOakContext = {
      response: { status: 200, body: undefined },
    };
    await boolMiddleware(ctxNoHeaders, async () => {
      throw new Error("Logged to console");
    });
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
    expect(ctxNoHeaders.response.status).toBe(500);
  });

  it("rethrows unknown errors when handleUnknownErrors is false", async () => {
    const middleware = KitOakMiddleware();
    const ctx = createMockContext();

    await expect(
      middleware(ctx, async () => {
        throw new Error("Unhandled Oak error");
      }),
    ).rejects.toThrow("Unhandled Oak error");
  });
});
