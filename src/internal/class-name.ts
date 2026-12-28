type ClassSource<S> = string | ((state: S) => string) | undefined;

/**
 * Adds a component's own class to a consumer's `className`. React Aria joins a context string with a string of ours and otherwise lets
 * the component's own value replace the context's, so a string stays a string and only a function is wrapped.
 */
export function withClass<S>(base: string, source: ClassSource<S>): string | ((state: S) => string) {
  if (typeof source === 'function') {
    return (state) => {
      const extra = source(state);
      return extra ? `${base} ${extra}` : base;
    };
  }
  return source ? `${base} ${source}` : base;
}
