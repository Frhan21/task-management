import axios from "axios";
import { cookies } from "next/headers";
import { toApiError, unwrapEnvelope, type ApiEnvelope } from "@/lib/api/errors";

// Fetcher server-side: panggil /api/v1 via URL absolut dan teruskan header
// Cookie dari next/headers supaya sesi ikut (keputusan D7). Hanya untuk
// server (Server Component / route handler).
const getBaseUrl = () => process.env.AUTH_URL ?? "http://localhost:3000";

export const serverApiClient = axios.create({
  baseURL: getBaseUrl(),
  timeout: 15_000,
});

serverApiClient.interceptors.request.use(async (config) => {
  // cookies() async di Next 16; dipanggil per-request di sini.
  const cookieStore = await cookies();
  config.headers.Cookie = cookieStore.toString();
  return config;
});

serverApiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
);

async function serverRequest<T>(
  method: "get" | "post",
  url: string,
  body?: unknown,
  params?: object,
): Promise<T> {
  try {
    const response = await serverApiClient.request<ApiEnvelope<T>>({
      method,
      url,
      data: body,
      params,
    });
    return unwrapEnvelope(response.data);
  } catch (error) {
    throw toApiError(error);
  }
}

export function serverApiGet<T>(url: string, params?: object): Promise<T> {
  return serverRequest("get", url, undefined, params);
}

export function serverApiPost<T>(url: string, body?: unknown): Promise<T> {
  return serverRequest("post", url, body);
}
