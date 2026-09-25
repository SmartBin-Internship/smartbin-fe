export function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "response" in err) {
    const ax = err as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    return ax.response?.data?.message || ax.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
