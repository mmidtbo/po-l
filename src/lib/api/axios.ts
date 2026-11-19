import axios, { type AxiosResponse } from "axios";
import { toast } from "sonner";
import { queryClient } from "../queryClient";

export type ApiResult<T> =
  { data: T; error: null } | { data: null; error: string };

const api = axios.create({
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/me") ||
    url.includes("/auth/current") ||
    url.endsWith("/auth")
  );
}

function extractErrorMessage(error: any): string {
  if (!error.response) {
    return error.code === "ECONNABORTED"
      ? "Koneksi ke server terlalu lama. Coba lagi."
      : "Tidak dapat terhubung ke server. Pastikan backend berjalan.";
  }

  const data = error.response?.data;
  const message = data?.message ?? data?.errors;

  if (Array.isArray(message)) {
    return message
      .map((item: any) => (typeof item === "string" ? item : item?.message))
      .filter(Boolean)
      .join(", ");
  }

  if (typeof message === "string" && message) return message;
  if (data?.error) return String(data.error);
  return error.message || "Terjadi kesalahan";
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !isAuthEndpoint(error.config?.url)) {
      queryClient.setQueryData(["auth_user"], null);
      if (window.location.pathname !== "/login") {
        toast.error("Sesi Anda telah berakhir. Silakan login kembali.");
        window.location.assign("/login");
      }
    }

    return Promise.reject(new Error(extractErrorMessage(error)));
  },
);

async function unwrap<T>(request: Promise<AxiosResponse<T>>): Promise<T> {
  const response = await request;
  return response.data;
}

export async function safeRequest<T>(
  request: Promise<T>,
): Promise<ApiResult<T>> {
  try {
    const data = await request;
    return {
      data,
      error: null,
    };
  } catch (err: any) {
    return {
      data: null,
      error: err.message || "Unknown error",
    };
  }
}

export const apiSafe = {
  get: <T>(url: string) => safeRequest(unwrap(api.get<T>(url))),

  post: <T>(url: string, data: any) =>
    safeRequest(unwrap(api.post<T>(url, data))),

  put: <T>(url: string, data: any) =>
    safeRequest(unwrap(api.put<T>(url, data))),

  patch: <T>(url: string, data: any) =>
    safeRequest(unwrap(api.patch<T>(url, data))),

  delete: <T>(url: string, data?: any) =>
    safeRequest(unwrap(api.delete<T>(url, data ? { data } : undefined))),
};

export default api;
