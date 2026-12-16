declare module "@dotenvx/primitives" {
  const primitives: {
    scan(source: string): { parsed: Record<string, string[]> };
    encrypted(value: string): boolean;
  };
  export default primitives;
}
