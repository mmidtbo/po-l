import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiSafe } from "@/lib/api/axios";
import {
  REMAJA,
  remajaUrl,
  type RemajaListResponse,
  type TipeKunjungan,
} from "@/lib/types";

export type RemajaFilters = {
  search: string;
  typeFilter: "all" | TipeKunjungan;
  page: number;
  pageSize: number;
};

/** Data layer for the remaja page. UI state stays in the page. */
export function useRemaja(filters: RemajaFilters) {
  const queryClient = useQueryClient();

  const { search, typeFilter, page, pageSize } = filters;

  const list = useQuery({
    queryKey: ["remaja", "list", { search, typeFilter, page, pageSize }],
    queryFn: async () => {
      const response = await apiSafe.get<RemajaListResponse>(
        remajaUrl({
          q: search,
          tipe: typeFilter === "all" ? undefined : typeFilter,
          page,
          take: pageSize,
        }),
      );

      if (!response.error && response.data) return response.data;

      // Backend returns 404 when the filtered list is empty.
      if (
        response.error &&
        /masih kosong|tidak ditemukan/i.test(response.error)
      ) {
        return {
          data: [],
          meta: { page, take: pageSize, total: 0, total_pages: 1 },
          status_code: 200,
        };
      }

      throw new Error(response.error ?? "Gagal memuat data.");
    },
  });

  const records = list.data?.data ?? [];
  const meta = list.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(1, meta?.total_pages ?? 1);

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiSafe.delete(
        `${REMAJA}/screening/${encodeURIComponent(id)}`,
      );
      if (response.error) throw new Error(response.error);
      return id;
    },
    onSuccess: () => {
      toast.success("Data pemeriksaan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["remaja"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  function invalidateRemaja() {
    queryClient.invalidateQueries({ queryKey: ["remaja"] });
  }

  return {
    list,
    records,
    meta,
    total,
    totalPages,
    remove,
    invalidateRemaja,
  };
}
