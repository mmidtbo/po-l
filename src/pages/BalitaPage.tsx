import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  IconChevronLeft,
  IconChevronRight,
  IconClipboardPlus,
  IconDotsVertical,
  IconSearch,
  IconStethoscope,
  IconTrash,
} from "@tabler/icons-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/posyandu/page-header";
import { ScreeningForm } from "@/components/posyandu/screening-form";
import { apiSafe } from "@/lib/api/axios";
import { normalizeTipeKunjungan } from "@/lib/screening";
import {
  BALITA,
  TIPE_KUNJUNGAN_OPTIONS,
  balitaUrl,
  formatDate,
  formatNumber,
  type ListResponse,
  type PeriksaBalita,
  type TipeKunjungan,
} from "@/lib/types";

const PAGE_SIZES = [5, 10, 20];

function Measurement({
  bb,
  pb,
  lila,
}: {
  bb: PeriksaBalita["bb_terkini"];
  pb: PeriksaBalita["pb_terkini"];
  lila: PeriksaBalita["lila"];
}) {
  return (
    <div className="space-y-0.5 text-sm tabular-nums">
      <div>
        <span className="text-muted-foreground">BB </span>
        {formatNumber(bb)} kg
      </div>
      <div>
        <span className="text-muted-foreground">PB </span>
        {formatNumber(pb)} cm
      </div>
      {formatNumber(lila) !== "-" && (
        <div>
          <span className="text-muted-foreground">LILA </span>
          {formatNumber(lila)} cm
        </div>
      )}
    </div>
  );
}

export function BalitaPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialNik] = React.useState(() => searchParams.get("nik") ?? "");

  const [showForm, setShowForm] = React.useState(Boolean(initialNik));
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<"all" | TipeKunjungan>(
    "all",
  );
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [deleteTarget, setDeleteTarget] = React.useState<PeriksaBalita | null>(
    null,
  );

  React.useEffect(() => {
    if (initialNik) setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    setPage(1);
  }, [search, typeFilter, from, to, pageSize]);

  const screenings = useQuery({
    queryKey: [
      "balita",
      "list",
      { search, typeFilter, from, to, page, pageSize },
    ],
    queryFn: async () => {
      const response = await apiSafe.get<ListResponse<PeriksaBalita>>(
        balitaUrl({
          q: search,
          tipe: typeFilter === "all" ? undefined : typeFilter,
          from: from || undefined,
          to: to || undefined,
          page,
          take: pageSize,
        }),
      );
      if (response.error || !response.data) {
        throw new Error(response.error ?? "Gagal memuat data.");
      }
      return response.data;
    },
  });

  const records = screenings.data?.data ?? [];
  const meta = screenings.data?.meta;
  const totalPages = Math.max(1, meta?.total_pages ?? 1);
  const total = meta?.total ?? 0;

  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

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
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["balita"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
      setDeleteTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pemeriksaan Balita"
        description="Catat hasil penimbangan dan pengukuran pada kunjungan posyandu."
        actions={
          <Button
            variant={showForm ? "outline" : "default"}
            onClick={() => setShowForm((prev) => !prev)}
          >
            <IconClipboardPlus />
            {showForm ? "Tutup Formulir" : "Tambah Pemeriksaan"}
          </Button>
        }
      />

      {showForm && (
        <Card className="mx-4 lg:mx-6">
          <CardHeader>
            <CardTitle>Formulir Pemeriksaan Baru</CardTitle>
            <CardDescription>
              Data akan tersimpan pada riwayat balita sesuai NIK yang diisi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScreeningForm
              initialNik={initialNik}
              onCancel={() => setShowForm(false)}
              onSaved={() => {
                setShowForm(false);
                queryClient.invalidateQueries({ queryKey: ["balita"] });
              }}
            />
          </CardContent>
        </Card>
      )}

      <Card className="mx-4 lg:mx-6">
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <IconSearch className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, NIK, atau periode survey..."
              className="pl-9"
            />
          </div>

          <Select
            value={typeFilter}
            onValueChange={(value) =>
              setTypeFilter(value as "all" | TipeKunjungan)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Tipe kunjungan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua kunjungan</SelectItem>
              {TIPE_KUNJUNGAN_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="date"
            aria-label="Dari tanggal"
            value={from}
            max={to || undefined}
            onChange={(event) => setFrom(event.target.value)}
          />
          <Input
            type="date"
            aria-label="Sampai tanggal"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
          />
        </CardContent>
      </Card>

      <div className="mx-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground lg:mx-6">
        <div>
          Menampilkan{" "}
          <span className="font-medium text-foreground">{records.length}</span>{" "}
          dari <span className="font-medium text-foreground">{total}</span>{" "}
          pemeriksaan
        </div>
        <div className="flex items-center gap-2">
          <span>
            Halaman {page} dari {totalPages}
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => setPageSize(Number(value))}
          >
            <SelectTrigger className="w-20" aria-label="Jumlah per halaman">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span>per halaman</span>
        </div>
      </div>

      <Card className="mx-4 lg:mx-6">
        <CardContent>
          {screenings.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : screenings.isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Gagal memuat data pemeriksaan.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => screenings.refetch()}
              >
                Coba lagi
              </Button>
            </div>
          ) : records.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconStethoscope />
                </EmptyMedia>
                <EmptyTitle>
                  {total === 0
                    ? "Belum ada pemeriksaan"
                    : "Tidak ada hasil yang cocok"}
                </EmptyTitle>
                <EmptyDescription>
                  {total === 0
                    ? "Mulai dengan mencatat pemeriksaan balita pertama."
                    : "Ubah kata kunci atau filter untuk melihat data lain."}
                </EmptyDescription>
              </EmptyHeader>
              {total === 0 && (
                <EmptyContent>
                  <Button size="sm" onClick={() => setShowForm(true)}>
                    <IconClipboardPlus />
                    Tambah pemeriksaan
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead>Tanggal survey</TableHead>
                    <TableHead>Balita</TableHead>
                    <TableHead className="text-right">Usia</TableHead>
                    <TableHead>Pengukuran</TableHead>
                    <TableHead>Kunjungan</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="whitespace-nowrap align-top text-muted-foreground">
                        {formatDate(record.tanggal_survey)}
                        {record.periode_survey && (
                          <div className="text-xs">{record.periode_survey}</div>
                        )}
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="font-medium">
                          {record.warga?.nama ?? "Warga terdaftar"}
                        </div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {record.warga?.nik ?? record.warga_id.slice(0, 12)}
                        </div>
                      </TableCell>
                      <TableCell className="align-top text-right tabular-nums">
                        {record.usia_bulan !== null &&
                        record.usia_bulan !== undefined
                          ? `${record.usia_bulan} bln`
                          : "-"}
                      </TableCell>
                      <TableCell className="align-top">
                        <Measurement
                          bb={record.bb_terkini}
                          pb={record.pb_terkini}
                          lila={record.lila}
                        />
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {normalizeTipeKunjungan(record.tipe_kunjungan)}
                      </TableCell>
                      <TableCell className="align-top">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground"
                            >
                              <IconDotsVertical />
                              <span className="sr-only">Buka menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(record)}
                            >
                              <IconTrash />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1}
              >
                <IconChevronLeft />
                <span className="sr-only">Halaman sebelumnya</span>
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={page >= totalPages}
              >
                <IconChevronRight />
                <span className="sr-only">Halaman berikutnya</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mx-4 text-xs text-muted-foreground lg:mx-6">
        Nama balita dan hasil pengukuran diambil langsung dari data backend.
      </div>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <IconTrash className="size-4" />
            </AlertDialogMedia>
            <AlertDialogTitle>Hapus data pemeriksaan?</AlertDialogTitle>
            <AlertDialogDescription>
              Riwayat pemeriksaan tanggal{" "}
              <strong>{formatDate(deleteTarget?.tanggal_survey)}</strong> akan
              dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => {
                if (deleteTarget) remove.mutate(deleteTarget);
              }}
            >
              {remove.isPending ? "Menghapus..." : "Ya, hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
