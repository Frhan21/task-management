import axios from "axios";
import { toApiError, unwrapEnvelope, type ApiEnvelope } from "@/lib/api/errors";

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
  method: "get" | "post",
  url: string,
  body?: unknown,
  params?: object,
): Promise<T> {
  try {
    const response = await apiClient.request<ApiEnvelope<T>>({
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

export function apiGet<T>(url: string, params?: object): Promise<T> {
  return request("get", url, undefined, params);
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request("post", url, body);
}
