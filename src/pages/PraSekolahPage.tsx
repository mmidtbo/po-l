import * as React from "react";
import { useSearchParams } from "react-router-dom";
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
import { PraSekolahScreeningForm } from "@/components/posyandu/prasekolah-screening-form";
import { usePraSekolah } from "@/hooks/usePraSekolah";
import { normalizeTipeKunjungan } from "@/lib/screening";
import {
  TIPE_KUNJUNGAN_OPTIONS,
  formatDate,
  formatNumber,
  type PeriksaPraSekolah,
  type TipeKunjungan,
} from "@/lib/types";

const PAGE_SIZES = [5, 10, 20];

function Measurement({
  berat,
  tinggi,
  lika,
  kategoriLika,
  lingkarPerut,
}: {
  berat: PeriksaPraSekolah["berat_badan"];
  tinggi: PeriksaPraSekolah["tinggi_badan"];
  lika: PeriksaPraSekolah["lika"];
  kategoriLika: PeriksaPraSekolah["kategori_lika"];
  lingkarPerut: PeriksaPraSekolah["lingkar_perut"];
}) {
  const likaValue = formatNumber(lika);
  const lp = formatNumber(lingkarPerut);

  return (
    <div className="space-y-0.5 text-sm tabular-nums">
      <div>
        <span className="text-muted-foreground">BB </span>
        {formatNumber(berat)} kg
      </div>
      <div>
        <span className="text-muted-foreground">PB </span>
        {formatNumber(tinggi)} cm
      </div>
      <div>
        <span className="text-muted-foreground">LIKA </span>
        {likaValue === "-" ? likaValue : `${likaValue} cm`}
        {kategoriLika && (
          <span className="text-xs text-muted-foreground">
            {" "}
            ({kategoriLika})
          </span>
        )}
      </div>
      <div>
        <span className="text-muted-foreground">Lingkar perut </span>
        {lp === "-" ? lp : `${lp} cm`}
      </div>
    </div>
  );
}

export function PraSekolahPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialNik] = React.useState(() => searchParams.get("nik") ?? "");

  const [showForm, setShowForm] = React.useState(Boolean(initialNik));
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<"all" | TipeKunjungan>(
    "all",
  );
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [deleteTarget, setDeleteTarget] =
    React.useState<PeriksaPraSekolah | null>(null);

  const { list, records, total, totalPages, remove, invalidatePraSekolah } =
    usePraSekolah({ search, typeFilter, page, pageSize });

  // Read NIK once; clear it from the URL after the form takes over.
  React.useEffect(() => {
    if (initialNik) setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset to page 1 when filters change.
  React.useEffect(() => {
    setPage(1);
  }, [search, typeFilter, pageSize]);

  // Keep page in range when data shrinks.
  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleToggleForm = () => setShowForm((prev) => !prev);
  const handleCloseForm = () => setShowForm(false);
  const handleOpenForm = () => setShowForm(true);

  const handleSaved = () => {
    setShowForm(false);
    invalidatePraSekolah();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;

    remove.mutate(deleteTarget.id, {
      onSettled: () => setDeleteTarget(null),
    });
  };

  const handleCloseDelete = () => setDeleteTarget(null);

  const handleDeleteDialogOpenChange = (open: boolean) => {
    if (!open && !remove.isPending) handleCloseDelete();
  };

  const handleRetry = () => list.refetch();

  const handlePrevPage = () => setPage((prev) => Math.max(1, prev - 1));
  const handleNextPage = () =>
    setPage((prev) => Math.min(totalPages, prev + 1));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pemeriksaan Pra Sekolah"
        description="Catat hasil penimbangan dan pengukuran anak pra sekolah pada kunjungan posyandu."
        actions={
          <Button
            variant={showForm ? "outline" : "default"}
            onClick={handleToggleForm}
          >
            <IconClipboardPlus />
            {showForm ? "Tutup Formulir" : "Tambah Pemeriksaan"}
          </Button>
        }
      />

      {showForm && (
        <Card className="mx-4 lg:mx-6">
          <CardHeader>
            <CardTitle>Formulir Pemeriksaan Pra Sekolah</CardTitle>
            <CardDescription>
              Data akan tersimpan pada riwayat anak sesuai NIK yang diisi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PraSekolahScreeningForm
              initialNik={initialNik}
              onCancel={handleCloseForm}
              onSaved={handleSaved}
            />
          </CardContent>
        </Card>
      )}

      <Card className="mx-4 lg:mx-6">
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <IconSearch className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau NIK anak..."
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
          {list.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : list.isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Gagal memuat data pemeriksaan.
              </p>
              <Button variant="outline" size="sm" onClick={handleRetry}>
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
                    ? "Mulai dengan mencatat pemeriksaan pra sekolah pertama."
                    : "Ubah kata kunci atau filter untuk melihat data lain."}
                </EmptyDescription>
              </EmptyHeader>
              {total === 0 && (
                <EmptyContent>
                  <Button size="sm" onClick={handleOpenForm}>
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
                    <TableHead>Anak</TableHead>
                    <TableHead>Pengukuran</TableHead>
                    <TableHead>IMT</TableHead>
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
                      <TableCell className="align-top">
                        <Measurement
                          berat={record.berat_badan}
                          tinggi={record.tinggi_badan}
                          lika={record.lika}
                          kategoriLika={record.kategori_lika}
                          lingkarPerut={record.lingkar_perut}
                        />
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="space-y-0.5 text-sm tabular-nums">
                          <div>{formatNumber(record.nilai_imt, 2)}</div>
                          {record.keterangan_imt && (
                            <div className="text-xs text-muted-foreground">
                              {record.keterangan_imt}
                            </div>
                          )}
                        </div>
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
                onClick={handlePrevPage}
                disabled={page <= 1}
              >
                <IconChevronLeft />
                <span className="sr-only">Halaman sebelumnya</span>
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={handleNextPage}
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
        Nama anak dan hasil pengukuran diambil langsung dari data backend.
      </div>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={handleDeleteDialogOpenChange}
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
              onClick={handleDelete}
            >
              {remove.isPending ? "Menghapus..." : "Ya, hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
