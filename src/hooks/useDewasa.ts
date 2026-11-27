import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiSafe } from "@/lib/api/axios";
import {
  DEWASA,
  dewasaUrl,
  type DewasaListResponse,
  type TipeKunjungan,
} from "@/lib/types";

export type DewasaFilters = {
  search: string;
  typeFilter: "all" | TipeKunjungan;
  page: number;
  pageSize: number;
};

/** Data layer for the dewasa page. UI state stays in the page. */
export function useDewasa(filters: DewasaFilters) {
  const queryClient = useQueryClient();

  const { search, typeFilter, page, pageSize } = filters;

  const list = useQuery({
    queryKey: ["dewasa", "list", { search, typeFilter, page, pageSize }],
    queryFn: async () => {
      const response = await apiSafe.get<DewasaListResponse>(
        dewasaUrl({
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
        `${DEWASA}/screening/${encodeURIComponent(id)}`,
      );
      if (response.error) throw new Error(response.error);
      return id;
    },
    onSuccess: () => {
      toast.success("Data pemeriksaan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["dewasa"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  function invalidateDewasa() {
    queryClient.invalidateQueries({ queryKey: ["dewasa"] });
  }

  return {
    list,
    records,
    meta,
    total,
    totalPages,
    remove,
    invalidateDewasa,
  };
}
