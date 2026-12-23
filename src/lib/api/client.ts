import axios from "axios";
import { toApiError, unwrapEnvelope, type ApiEnvelope } from "@/lib/api/errors";
import { trackRequest } from "@/lib/api/in-flight";

// Fetcher client-side: baseURL relatif, cookie sesi (httpOnly) dikirim browser
// secara otomatis. Dipakai TanStack Query di fase berikutnya.
export const apiClient = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  timeout: 15_000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
);

async function request<T>(
  method: "get" | "post" | "patch" | "delete",
  url: string,
  body?: unknown,
  params?: object,
): Promise<T> {
  try {
    const response = await trackRequest(
      apiClient.request<ApiEnvelope<T>>({ method, url, data: body, params }),
    );
    return unwrapEnvelope(response.data);
  } catch (error) {
    throw toApiError(error);
  }
}

export function apiGet<T>(url: string, params?: object): Promise<T> {
  return request("get", url, undefined, params);
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request("post", url, body);
}

export function apiPatch<T>(url: string, body: unknown): Promise<T> {
  return request("patch", url, body);
}

export function apiDelete<T>(url: string): Promise<T> {
  return request("delete", url);
}
