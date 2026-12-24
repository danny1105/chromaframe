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

const seen = new Set<string>();

/** Logs one development warning per distinct key for the life of the page. */
export function warnOnce(key: string, message: string): void {
  if (!isDevelopment() || seen.has(key)) return;
  seen.add(key);
  console.warn(`[chromaframe] ${message}`);
}
