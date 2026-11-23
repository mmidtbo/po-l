import axios, {
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { toast } from "sonner";
import { queryClient } from "../queryClient";
import { REFRESH_TOKEN, type RefreshTokenResponse } from "../types";

export type ApiResult<T> =
  { data: T; error: null } | { data: null; error: string };

const api = axios.create({
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

function isRefreshEndpoint(url: string | undefined): boolean {
  return !!url && url.includes("/token");
}

function isLoginEndpoint(url: string | undefined): boolean {
  return !!url && url.includes("/auth/login");
}

function isAuthCheck(url: string | undefined): boolean {
  return !!url && url.includes("/auth/me");
}

let refreshPromise: Promise<boolean> | null = null;

// Share one refresh across simultaneous 401s to avoid rotating the cookie twice.
function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = axios
      .get<RefreshTokenResponse>(REFRESH_TOKEN, {
        withCredentials: true,
        timeout: 15000,
      })
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function handleSessionExpired(url: string | undefined): void {
  const wasAuthenticated = queryClient.getQueryData(["auth_user"]) !== null;
  queryClient.setQueryData(["auth_user"], null);

  // Auth checks fail silently on a fresh visit; the router sends users to /login.
  if (
    !wasAuthenticated ||
    window.location.pathname === "/login" ||
    isAuthCheck(url)
  )
    return;

  toast.error("Sesi Anda telah berakhir. Silakan login kembali.");
  window.location.assign("/login");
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
    const config = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    const url = config?.url;

    if (error.response?.status === 401 && config) {
      if (config._retry) {
        handleSessionExpired(url);
        return Promise.reject(new Error(extractErrorMessage(error)));
      }

      if (!isRefreshEndpoint(url) && !isLoginEndpoint(url)) {
        const refreshed = await refreshSession();

        if (refreshed) {
          config._retry = true;
          return api(config);
        }

        handleSessionExpired(url);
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
