export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error ?? "Something went wrong";
    throw new ApiError(response.status, message, body?.code);
  }

  return body as T;
}
