import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiSafe } from "@/lib/api/axios";
import {
  PRASEKOLAH,
  prasekolahUrl,
  type PraSekolahListResponse,
  type TipeKunjungan,
} from "@/lib/types";

export type PraSekolahFilters = {
  search: string;
  typeFilter: "all" | TipeKunjungan;
  page: number;
  pageSize: number;
};

/** Data layer for the pra-sekolah page. UI state stays in the page. */
export function usePraSekolah(filters: PraSekolahFilters) {
  const queryClient = useQueryClient();

  const { search, typeFilter, page, pageSize } = filters;

  const list = useQuery({
    queryKey: ["prasekolah", "list", { search, typeFilter, page, pageSize }],
    queryFn: async () => {
      const response = await apiSafe.get<PraSekolahListResponse>(
        prasekolahUrl({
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
        `${PRASEKOLAH}/screening/${encodeURIComponent(id)}`,
      );
      if (response.error) throw new Error(response.error);
      return id;
    },
    onSuccess: () => {
      toast.success("Data pemeriksaan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["prasekolah"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  function invalidatePraSekolah() {
    queryClient.invalidateQueries({ queryKey: ["prasekolah"] });
  }

  return {
    list,
    records,
    total,
    totalPages,
    remove,
    invalidatePraSekolah,
  };
}
