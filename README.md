# Official @wthek Extension – Oak Middleware for `http-error-kit`

**Seamless Deno & Oak Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware answers `http-error-kit` errors in Oak with their status code, headers and JSON body, as Problem Details when that is on._

> 💡 What the HEK?! Need a hassle-free way to manage error responses for `http-error-kit` errors in Deno & Oak? `@wthek/oak-middleware` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Foak-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/oak-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Foak-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/oak-middleware)](https://bundlejs.com/?q=@wthek/oak-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://www.npmjs.com/package/@wthek/oak-middleware)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-oak-middleware?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-oak-middleware/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/006844cb6c574fd5a87bdd53136b60de)](https://app.codacy.com/gh/Skillnter/wthek-oak-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/006844cb6c574fd5a87bdd53136b60de)](https://app.codacy.com/gh/Skillnter/wthek-oak-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/oak-middleware/)](https://socket.dev/npm/package/@wthek/oak-middleware/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/oak-middleware/badge.svg)](https://snyk.io/test/npm/@wthek/oak-middleware)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-oak-middleware)](https://github.com/Skillnter/wthek-oak-middleware/issues)<!-- CI, Quality & Security -->
---

<!-- Runtimes & Compatibility -->

![Deno](https://img.shields.io/badge/Deno-000000?logo=deno&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Web Standards](https://img.shields.io/badge/Web%20Standards-Fetch%20API-0284c7)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Foak-middleware)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-oak-middleware/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The error-handling middleware for Oak, on Deno and Node.js.
- **Status, headers and body** – Sends the error's status code, its headers (`WWW-Authenticate`, `Allow`, `Retry-After`) and its body. Headers set earlier in the request, such as CORS headers, are kept.
- **Problem Details** – With `KitHttpErrorConfig.useProblemDetails()`, responses are RFC 9457 Problem Details sent as `application/problem+json`.
- **Unknown errors masked** – With `handleUnknownErrors`, any other error becomes a 500 that reveals nothing. Oak's own client errors (`ctx.throw(400)`, `ctx.assert`, a bad JSON body) keep their status and message.
- **Unknown routes** – `KitOakNotFoundHandler()` answers them with a 404 in the same format, instead of Oak's empty 404.
- **Safe after the response is sent** – Errors thrown after Oak has sent the response are handed back to Oak unchanged.
- **Configurable Logging** – Boolean logging or a custom logger callback `(error, ctx)`.
- **Oak 17 (`@oak/oak` from JSR) on Deno and Node.js**, typed structurally so the package doesn't depend on Oak. ES modules and CommonJS.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Custom Formatting with KitHttpErrorConfig](#custom-formatting-with-kithttperrorconfig)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

Deno:

```console
deno add jsr:@oak/oak npm:@wthek/oak-middleware npm:http-error-kit
```

Node.js:

```console
npx jsr add @oak/oak
npm install @wthek/oak-middleware http-error-kit
```

> **npm 12 or later:** add `allow-remote=root` to the project's `.npmrc` before `npx jsr add`: JSR serves its packages from `npm.jsr.io`, and npm 12 refuses tarballs from another host by default (`EALLOWREMOTE`).

> **Peer dependency:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.

## Usage

Register `KitOakMiddleware` **first**, so it wraps everything after it. Register `KitOakNotFoundHandler()` right after it, before your routes.

```typescript
import { Application, Router } from "@oak/oak";
import { KitOakMiddleware, KitOakNotFoundHandler } from "@wthek/oak-middleware";
import { NotFoundError, UnauthorizedError } from "http-error-kit";

const app = new Application();

// 1. Errors, at the top of the stack
app.use(KitOakMiddleware({ log: true, handleUnknownErrors: true }));

// 2. Unknown routes
app.use(KitOakNotFoundHandler());

// 3. Routes
const router = new Router();
router.get("/items/:id", (ctx) => {
  throw new NotFoundError("Item not found", { id: ctx.params.id });
});
router.get("/me", () => {
  throw new UnauthorizedError("Token expired").setHeader(
    "WWW-Authenticate",
    'Bearer realm="api"',
  );
});

app.use(router.routes());
app.use(router.allowedMethods());

await app.listen({ port: 8000 });
```

`KitOakNotFoundHandler()` is optional. Without it, Oak answers unknown routes with an empty 404. It treats a request as unanswered when, after the routes ran, its status is still 404 and it has no body, so `router.allowedMethods()` answers (405, 501) are left alone.

### Custom Logging Example

```typescript
app.use(
  KitOakMiddleware({
    log: (error, ctx) => {
      logger.error(
        { err: error, status: ctx.response.status },
        "Request failed",
      );
    },
    handleUnknownErrors: true,
  }),
);
```

## Options

| Option                | Type                                                         | Default | Description                                                                                                                                                                                                                                                     |
| :-------------------- | :----------------------------------------------------------- | :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown, ctx: IKitOakContext) => void)` | `false` | When `true`, logs via `console.error`. When a function is provided, receives `(error, ctx)` for custom logging.                                                                                                                                                 |
| `handleUnknownErrors` | `boolean`                                                    | `false` | When `true`, answers errors that aren't kit errors too: an error with a 4xx `status` keeps it (and its message when marked `expose`, as Oak's `HttpError` is); anything else becomes a 500 with only the status phrase. When `false`, they are rethrown to Oak. |

## Responses

The middleware sends what `serializeKitError()` from `http-error-kit` returns:

- **Status:** the error's status code.
- **Headers:** headers set on the error with `setHeader()` or `setHeaders()`, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
- **Content type:** `application/problem+json` for Problem Details, otherwise `application/json`.
- **Body:** the error's JSON body.

```typescript
// Default
throw new NotFoundError("User not found");
// 404, application/json
// { "statusCode": 404, "message": "User not found" }

// With KitHttpErrorConfig.useProblemDetails()
throw new NotFoundError("User not found", { userId: "42" });
// 404, application/problem+json
// { "type": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
//   "title": "Not Found", "status": 404, "detail": "User not found", "userId": "42" }
```

Unknown routes get a `NotFoundError` with the request path (without the query string) as the Problem Details `instance`.

Errors the middleware doesn't answer are rethrown to Oak, which answers them in plain text (the message for client errors, "Internal Server Error" otherwise) and dispatches an `error` event on the app. Errors thrown after the response was sent are rethrown too, unchanged.

## Custom Formatting with `KitHttpErrorConfig`

Customize the output JSON payload across all errors globally:

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    timestamp: new Date().toISOString(),
    status: statusCode,
    error: message,
    details,
  }),
);
```

## Migrating from 1.x

- **Headers:** headers set on an error with `setHeader()` are now sent (1.x dropped them).
- **Unknown errors with `handleUnknownErrors`:** Oak's client errors, such as `ctx.throw(400)`, `ctx.assert(cond, 403)` or a body that isn't valid JSON, keep their status and message. 1.x turned every one into a 500. Other errors are still a 500, as Problem Details when that is on.
- **Errors after the response was sent** are rethrown to Oak unchanged. 1.x tried to write to the sent response, so Oak reported "The response is not writable." instead of the real error.
- **New:** `KitOakNotFoundHandler()` for unknown routes.
- **Types:** `IKitOakContext` gained the optional `request.url.pathname` and `response.writable` it reads. Oak's `Context` matches it as before.
- **Dependencies:** `http-response-status-code` is no longer a dependency of this package. Requires `http-error-kit` 2.x.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Deno / Oak Error Handling Rule

- Always throw semantic error classes from `http-error-kit` (e.g., `BadRequestError`, `NotFoundError`, `UnauthorizedError`) inside Oak routes and middleware.
- Register `app.use(KitOakMiddleware({ handleUnknownErrors: true }))` from `@wthek/oak-middleware` first, then `app.use(KitOakNotFoundHandler())`, then `router.routes()`.
- Set extra response headers on the error with `.setHeader(name, value)`.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/oak-middleware` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/oak-middleware). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/oak-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
