// ts-jest resolves modules the node10 way, which ignores the `exports` map
// of the JSR build of Oak. Point the bare import at its type declarations.
declare module "@oak/oak" {
  export * from "@oak/oak/_dist/mod";
}
