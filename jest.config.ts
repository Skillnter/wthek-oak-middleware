import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  roots: ["<rootDir>/test"],
  testMatch: ["<rootDir>/test/**/*.spec.ts"],
  collectCoverage: true,
  coverageDirectory: "coverage",
  moduleFileExtensions: ["ts", "tsx", "js"],
  verbose: true,
  collectCoverageFrom: ["src/**/*.ts"],
  // Oak (from JSR) and its dependencies ship as ES modules only, so ts-jest
  // compiles them to CommonJS for the tests along with the sources.
  transform: {
    "^.+\\.[tj]s$": [
      "ts-jest",
      {
        tsconfig: { target: "es2022", allowJs: true, lib: ["es2022", "dom"] },
        diagnostics: { exclude: ["**/node_modules/**"] },
      },
    ],
  },
  transformIgnorePatterns: ["/node_modules/(?!(@oak|@jsr|path-to-regexp)/)"],
};

export default config;
