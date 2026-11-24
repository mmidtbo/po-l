import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiSafe } from "@/lib/api/axios";
import {
  BALITA,
  balitaUrl,
  type ListResponse,
  type PeriksaBalita,
  type TipeKunjungan,
} from "@/lib/types";

export type BalitaFilters = {
  search: string;
  typeFilter: "all" | TipeKunjungan;
  page: number;
  pageSize: number;
};

/** Data layer for the balita page. UI state stays in the page. */
export function useBalita(filters: BalitaFilters) {
  const queryClient = useQueryClient();

  const { search, typeFilter, page, pageSize } = filters;

  const screenings = useQuery({
    queryKey: ["balita", "list", { search, typeFilter, page, pageSize }],
    queryFn: async () => {
      const response = await apiSafe.get<ListResponse<PeriksaBalita>>(
        balitaUrl({
          q: search,
          tipe: typeFilter === "all" ? undefined : typeFilter,
          page,
          take: pageSize,
        }),
      );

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

      if (response.error || !response.data) {
        throw new Error(response.error ?? "Gagal memuat data.");
      }

      return response.data;
    },
  });

  const records = screenings.data?.data ?? [];
  const meta = screenings.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(1, meta?.total_pages ?? 1);

  const remove = useMutation({
    mutationFn: async (record: PeriksaBalita) => {
      const response = await apiSafe.delete(
        `${BALITA}/screening/${encodeURIComponent(record.id)}`,
      );
      if (response.error) throw new Error(response.error);
      return record;
    },
    onSuccess: () => {
      toast.success("Data pemeriksaan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["balita"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  function invalidateBalita() {
    queryClient.invalidateQueries({ queryKey: ["balita"] });
  }

  return {
    screenings,
    records,
    meta,
    total,
    totalPages,
    remove,
    invalidateBalita,
  };
}
