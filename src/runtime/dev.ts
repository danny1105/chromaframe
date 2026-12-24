import { useCallback, useState } from 'react';

declare const process: { env: { NODE_ENV?: string } };

// Development-only diagnostics. Bundlers replace `process.env.NODE_ENV`; where `process` does not exist the read
// throws and is treated as production, so an unbundled browser never logs.
function isDevelopment(): boolean {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
}

/** A short description of any runtime value that cannot throw (BigInt, cycles, null-prototype objects, symbols). */
export function describeValue(value: unknown): string {
  switch (typeof value) {
    case 'string':
      return JSON.stringify(value);
    case 'bigint':
      return `${value}n`;
    case 'symbol':
      return 'symbol';
    case 'function':
      return 'function';
    case 'object':
      return value === null ? 'null' : Array.isArray(value) ? 'array' : 'object';
    default:
      return String(value);
  }
}

/** Per-provider warning function: logs each distinct key once for the life of that provider. The message is only built in development. */
export function useWarnOnce(): (key: string, message: () => string) => void {
  const [seen] = useState(() => new Set<string>());
  return useCallback(
    (key, message) => {
      if (!isDevelopment() || seen.has(key)) return;
      seen.add(key);
      console.warn(`[chromaframe] ${message()}`);
    },
    [seen],
  );
}
