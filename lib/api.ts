export async function api<T>(
  path: string,
  init?: RequestInit,
): Promise<{ data: T | null; ok: boolean; status: number; error?: string }> {
  const response = await fetch(`/api/backend/${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });
  const text = await response.text();
  let data: T | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const errorData = data as unknown as { error?: string; detail?: string } | null;
    return {
      data,
      ok: false,
      status: response.status,
      error: errorData?.error || errorData?.detail || "Произошла ошибка сервера.",
    };
  }
  return { data, ok: true, status: response.status };
}
