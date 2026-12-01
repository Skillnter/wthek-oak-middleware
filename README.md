# Official @wthek Extension – Oak Middleware for `http-error-kit`

**Seamless Deno & Oak Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware ensures that all `http-error-kit` errors are properly formatted and returned with the correct HTTP status codes and `Content-Type` headers in Oak._

> 💡 What the HEK?! Need a hassle-free way to manage error responses for `http-error-kit` errors in Deno & Oak? `@wthek/oak-middleware` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Foak-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/oak-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Foak-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/oak-middleware)](https://bundlejs.com/?q=@wthek/oak-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/oak-middleware)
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

- **Official `http-error-kit` Extension** – The recommended error-handling middleware for `@oak/oak` in Deno and Node.js.
- **RFC 7807 / 9457 Ready** – Automatically sets `application/problem+json` or `application/json` `Content-Type` headers.
- **Configurable Logging** – Enable `console.error` or pass a custom logger callback `(error, ctx)`.
- **`handleUnknownErrors` Option** – Optionally catch non-Kit errors and return structured `500` JSON responses.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/oak-middleware
```

## Usage

```typescript
import { Application, Router } from "jsr:@oak/oak";
import { KitHttpError } from "npm:http-error-kit";
import { NOT_FOUND } from "npm:http-response-status-code";
import { KitOakMiddleware } from "npm:@wthek/oak-middleware";

const app = new Application();
app.use(KitOakMiddleware({ log: true, handleUnknownErrors: true }));

const router = new Router();
router.get("/items/:id", () => {
  throw new KitHttpError(NOT_FOUND, "Item not found");
});

app.use(router.routes());
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown, ctx: IKitOakContext) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives `(error, ctx)`. |
| `handleUnknownErrors` | `boolean` | `false` | When `true`, non-Kit errors set a structured 500 JSON response instead of rethrowing. |

## AI Agent Integration

```markdown
### Deno / Oak Error Handling Rule
- Register `app.use(KitOakMiddleware({ handleUnknownErrors: true }))` from `@wthek/oak-middleware` before `router.routes()`.
- Throw `http-error-kit` errors directly inside Oak route handlers.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/oak-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
