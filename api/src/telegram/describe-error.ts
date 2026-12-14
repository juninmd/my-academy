/** A one-line reason for logs, without dumping whole HTTP client objects. */
export const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);
