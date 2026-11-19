import type { ListResponse } from "../types";
import { apiSafe } from "./axios";

/** Ambil `meta.total` dari endpoint list tanpa mengambil seluruh baris. */
export async function fetchCount<T>(url: string): Promise<number> {
  const response = await apiSafe.get<ListResponse<T>>(url);
  if (response.error || !response.data) {
    throw new Error(response.error ?? "Gagal memuat data.");
  }
  return response.data.meta.total;
}
