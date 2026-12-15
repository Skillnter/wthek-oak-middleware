/// <reference path="./oak.d.ts" />
import { Application, Router, type Context } from "@oak/oak";
import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import { KitGeneralError } from "http-error-kit/generic";
import {
  KitOakMiddleware,
  KitOakNotFoundHandler,
  type IKitOakContext,
  type IKitOakMiddlewareOptions,
} from "../src";
import { sendSerializedError } from "../src/utils";

type Route = (ctx: Context) => unknown;

describe("KitOakMiddleware on Oak 17", () => {
  let errors: unknown[];

  const build = (
    route: Route,
    options?: IKitOakMiddlewareOptions,
    { notFound = true } = {},
  ): Application => {
    const app = new Application({ logErrors: false });
    errors = [];
    app.addEventListener("error", (event) => {
      errors.push(event.error);
    });
    app.use(KitOakMiddleware(options));
    if (notFound) app.use(KitOakNotFoundHandler());
    const router = new Router();
    router.all("/r", async (ctx) => {
      await route(ctx);
    });
    app.use(router.routes());
    app.use(router.allowedMethods());
    return app;
  };

  const request = async (
    app: Application,
    path: string,
    init?: RequestInit,
  ): Promise<{
    status: number;
    type: string;
    text: string;
    headers: Headers;
  }> => {
    const res = await app.handle(new Request(`http://localhost${path}`, init));
    if (!res) throw new Error("Oak did not answer");
    return {
      status: res.status,
      type: res.headers.get("content-type") ?? "",
      text: await res.text(),
      headers: res.headers,
    };
  };

  afterEach(() => {
    KitHttpErrorConfig.resetFormatter();
    jest.restoreAllMocks();
  });

  describe("kit errors", () => {
    it("sends status and JSON body of a KitGeneralError", async () => {
      const res = await request(
        build(() => {
          throw new BadRequestError("Invalid email", { field: "email" });
        }),
        "/r",
      );
      expect(res.status).toBe(400);
      expect(res.type).toMatch(/^application\/json/);
      expect(JSON.parse(res.text)).toEqual({
        statusCode: 400,
        message: "Invalid email",
        details: { field: "email" },
      });
    });

    it("sends a KitHttpError with its formatter output", async () => {
      const res = await request(
        build(() => {
          throw new KitHttpError(409, "Taken").setFormatter((s, m) => ({
            code: s,
            error: m,
          }));
        }),
        "/r",
      );
      expect(res.status).toBe(409);
      expect(JSON.parse(res.text)).toEqual({ code: 409, error: "Taken" });
    });

    it("sends the error's headers", async () => {
      const res = await request(
        build(async () => {
          await Promise.resolve();
          throw new UnauthorizedError("Token expired").setHeader(
            "WWW-Authenticate",
            'Bearer realm="api"',
          );
        }),
        "/r",
      );
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe('Bearer realm="api"');
    });

    it("keeps headers set earlier in the request", async () => {
      const res = await request(
        build((ctx) => {
          ctx.response.headers.set("Access-Control-Allow-Origin", "*");
          throw new BadRequestError("Nope");
        }),
        "/r",
      );
      expect(res.status).toBe(400);
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
    });

    it("overrides a response type set before the error", async () => {
      const res = await request(
        build((ctx) => {
          ctx.response.type = "html";
          ctx.response.body = "<p>partial</p>";
          throw new BadRequestError("Nope");
        }),
        "/r",
      );
      expect(res.status).toBe(400);
      expect(res.type).toMatch(/^application\/json/);
      expect(JSON.parse(res.text)).toMatchObject({ message: "Nope" });
    });

    it("sends Problem Details as application/problem+json", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await request(
        build(() => {
          throw new NotFoundError("User 42 not found", { userId: "42" });
        }),
        "/r",
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(JSON.parse(res.text)).toMatchObject({
        title: "Not Found",
        status: 404,
        detail: "User 42 not found",
        userId: "42",
      });
    });

    it("keeps a KitGeneralError created directly", async () => {
      const res = await request(
        build(() => {
          throw new KitGeneralError(422, "Unprocessable");
        }),
        "/r",
      );
      expect(res.status).toBe(422);
      expect(JSON.parse(res.text)).toMatchObject({ message: "Unprocessable" });
    });

    it("does not emit answered errors on the app", async () => {
      await request(
        build(() => {
          throw new BadRequestError("Nope");
        }),
        "/r",
      );
      expect(errors).toEqual([]);
    });
  });

  describe("unknown errors without handleUnknownErrors", () => {
    it("are rethrown to Oak, which masks a 500", async () => {
      const res = await request(
        build(() => {
          throw new Error("SECRET");
        }),
        "/r",
      );
      expect(res.status).toBe(500);
      expect(res.text).toBe("Internal Server Error");
      expect(errors).toHaveLength(1);
      expect((errors[0] as Error).message).toBe("SECRET");
    });

    it("rethrow ctx.throw(400) to Oak, which keeps it", async () => {
      const res = await request(
        build((ctx) => ctx.throw(400, "Bad thing")),
        "/r",
      );
      expect(res.status).toBe(400);
      expect(res.text).toBe("Bad thing");
    });

    it("rethrow thrown values that aren't errors", async () => {
      const res = await request(
        build(() => {
          throw "SECRET";
        }),
        "/r",
      );
      expect(res.status).toBe(500);
      expect(res.text).not.toContain("SECRET");
    });
  });

  describe("unknown errors with handleUnknownErrors", () => {
    const on = { handleUnknownErrors: true };

    it("are masked as a 500 JSON body", async () => {
      const res = await request(
        build(() => {
          throw new Error("SECRET");
        }, on),
        "/r",
      );
      expect(res.status).toBe(500);
      expect(res.type).toMatch(/^application\/json/);
      expect(JSON.parse(res.text)).toEqual({
        statusCode: 500,
        message: "Internal Server Error",
      });
    });

    it.each([null, undefined, "SECRET", 42])(
      "mask a thrown %p",
      async (value) => {
        const res = await request(
          build(() => {
            throw value;
          }, on),
          "/r",
        );
        expect(res.status).toBe(500);
        expect(JSON.parse(res.text)).toEqual({
          statusCode: 500,
          message: "Internal Server Error",
        });
      },
    );

    it("are masked as Problem Details when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await request(
        build(() => {
          throw new Error("SECRET");
        }, on),
        "/r",
      );
      expect(res.status).toBe(500);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(res.text).not.toContain("SECRET");
    });

    it("keep the status and message of ctx.throw(400)", async () => {
      const res = await request(
        build((ctx) => ctx.throw(400, "Bad thing"), on),
        "/r",
      );
      expect(res.status).toBe(400);
      expect(JSON.parse(res.text)).toEqual({
        statusCode: 400,
        message: "Bad thing",
      });
    });

    it("keep the status of ctx.assert", async () => {
      const res = await request(
        build((ctx) => ctx.assert(false, 403, "No access"), on),
        "/r",
      );
      expect(res.status).toBe(403);
      expect(JSON.parse(res.text)).toEqual({
        statusCode: 403,
        message: "No access",
      });
    });

    it("keep 400 for a body that isn't valid JSON", async () => {
      const res = await request(
        build(async (ctx) => {
          await ctx.request.body.json();
        }, on),
        "/r",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{bad",
        },
      );
      expect(res.status).toBe(400);
      expect(JSON.parse(res.text)).toMatchObject({ statusCode: 400 });
    });

    it("mask the message of ctx.throw(503)", async () => {
      const res = await request(
        build((ctx) => ctx.throw(503, "SECRET"), on),
        "/r",
      );
      expect(res.status).toBe(500);
      expect(res.text).not.toContain("SECRET");
    });
  });

  describe("unknown routes", () => {
    it("answer 404 in the kit's format", async () => {
      const res = await request(
        build(() => undefined),
        "/missing?q=1",
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/json/);
      expect(JSON.parse(res.text)).toEqual({
        statusCode: 404,
        message: "Not Found",
      });
    });

    it("carry the path, without the query, as the Problem Details instance", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await request(
        build(() => undefined),
        "/missing?q=1",
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(JSON.parse(res.text)).toMatchObject({
        title: "Not Found",
        status: 404,
        instance: "/missing",
      });
    });

    it("leave answered requests alone", async () => {
      const res = await request(
        build((ctx) => {
          ctx.response.body = { ok: true };
        }),
        "/r",
      );
      expect(res.status).toBe(200);
      expect(JSON.parse(res.text)).toEqual({ ok: true });
    });

    it("leave a 204 without a body alone", async () => {
      const res = await request(
        build((ctx) => {
          ctx.response.status = 204;
        }),
        "/r",
      );
      expect(res.status).toBe(204);
    });

    it("leave the router's 405 alone", async () => {
      const router = new Router();
      router.get("/only-get", (ctx) => {
        ctx.response.body = "ok";
      });
      const app = new Application({ logErrors: false });
      app.use(KitOakMiddleware());
      app.use(KitOakNotFoundHandler());
      app.use(router.routes());
      app.use(router.allowedMethods());
      const res = await request(app, "/only-get", { method: "DELETE" });
      expect(res.status).toBe(405);
    });

    it("are Oak's empty 404 without the handler", async () => {
      const res = await request(
        build(() => undefined, undefined, { notFound: false }),
        "/missing",
      );
      expect(res.status).toBe(404);
      expect(res.text).toBe("");
    });
  });

  describe("logging", () => {
    it("logs with console.error when log is true", async () => {
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});
      const error = new BadRequestError("Nope");
      await request(
        build(
          () => {
            throw error;
          },
          { log: true },
        ),
        "/r",
      );
      expect(spy).toHaveBeenCalledWith(error);
    });

    it("calls a custom logger with the error and the context", async () => {
      const log = jest.fn();
      const error = new Error("boom");
      await request(
        build(
          () => {
            throw error;
          },
          { log, handleUnknownErrors: true },
        ),
        "/r",
      );
      expect(log).toHaveBeenCalledTimes(1);
      expect(log.mock.calls[0][0]).toBe(error);
      expect((log.mock.calls[0][1] as Context).request.url.pathname).toBe("/r");
    });

    it("does not log by default", async () => {
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});
      await request(
        build(() => {
          throw new BadRequestError("Nope");
        }),
        "/r",
      );
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe("errors after the response was sent", () => {
    it("are rethrown to Oak", async () => {
      const app = new Application({ logErrors: false });
      const seen: unknown[] = [];
      app.addEventListener("error", (event) => {
        seen.push(event.error);
      });
      const error = new BadRequestError("Too late");
      app.use(KitOakMiddleware({ handleUnknownErrors: true }));
      app.use(async (ctx) => {
        ctx.response.body = "done";
        await ctx.response.toDomResponse();
        throw error;
      });
      const res = await request(app, "/");
      expect(res.text).toBe("done");
      expect(seen).toEqual([error]);
    });
  });
});

describe("sendSerializedError", () => {
  it("writes status and body to a context without headers", () => {
    const ctx: IKitOakContext = { response: { status: 200, body: null } };
    sendSerializedError(ctx, {
      status: 400,
      headers: { "X-A": "1" },
      contentType: "application/json",
      body: { statusCode: 400 },
    });
    expect(ctx.response.status).toBe(400);
    expect(ctx.response.body).toBe('{"statusCode":400}');
  });
});
