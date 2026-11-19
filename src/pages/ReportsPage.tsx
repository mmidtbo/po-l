import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  IconHomeHeart,
  IconPrinter,
  IconReportAnalytics,
  IconUsersGroup,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/posyandu/page-header";
import { StatCards, type StatCardData } from "@/components/posyandu/stat-cards";
import {
  VisitTypeChart,
  type VisitTypeDatum,
} from "@/components/posyandu/visit-type-chart";
import { fetchCount } from "@/lib/api/count";
import {
  balitaUrl,
  wargaCountUrl,
  type PeriksaBalita,
  type Warga,
} from "@/lib/types";

const PERIODS = [
  { value: "30", label: "30 hari terakhir" },
  { value: "90", label: "90 hari terakhir" },
  { value: "365", label: "1 tahun terakhir" },
  { value: "all", label: "Semua waktu" },
];

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function periodRange(period: string) {
  if (period === "all") return { from: undefined, to: undefined };
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (Number(period) - 1));
  return { from: localDate(from), to: localDate(to) };
}

export function ReportsPage() {
  const [period, setPeriod] = React.useState("90");
  const { from, to } = React.useMemo(() => periodRange(period), [period]);

  const total = useQuery({
    queryKey: ["reports", "total", period],
    queryFn: () =>
      fetchCount<PeriksaBalita>(balitaUrl({ from, to, take: 1 })),
  });

  const homeVisits = useQuery({
    queryKey: ["reports", "home", period],
    queryFn: () =>
      fetchCount<PeriksaBalita>(
        balitaUrl({ from, to, tipe: "Kunjungan_Rumah", take: 1 }),
      ),
  });

  const balitaTerdata = useQuery({
    queryKey: ["warga", "count", "Balita"],
    queryFn: () => fetchCount<Warga>(wargaCountUrl("Balita")),
  });

  const isPending = total.isPending || homeVisits.isPending || balitaTerdata.isPending;
  const isError = total.isError || homeVisits.isError || balitaTerdata.isError;

  const totalValue = total.data ?? 0;
  const homeValue = homeVisits.data ?? 0;
  const homePct = totalValue ? Math.round((homeValue / totalValue) * 100) : 0;

  const cards: StatCardData[] = [
    {
      title: "Total Pemeriksaan",
      value: totalValue,
      hint: PERIODS.find((item) => item.value === period)?.label ?? "",
      description: "Seluruh screening pada periode terpilih",
      icon: IconReportAnalytics,
      tone: "primary",
    },
    {
      title: "Balita Terdaftar",
      value: balitaTerdata.data ?? 0,
      hint: "Warga dengan kategori balita",
      description: "Berdasarkan data warga",
      icon: IconUsersGroup,
      tone: "emerald",
    },
    {
      title: "Kunjungan Rumah",
      value: homeValue,
      hint: "Pelayanan langsung ke rumah warga",
      description: "Pada periode terpilih",
      icon: IconHomeHeart,
      tone: "amber",
    },
    {
      title: "Persentase Kunjungan Rumah",
      value: `${homePct}%`,
      hint: `${homeValue} dari ${totalValue} pemeriksaan`,
      description: "Proporsi pelayanan ke rumah warga",
      icon: IconHomeHeart,
      tone: "rose",
    },
  ];

  const visitTypes: VisitTypeDatum[] = [
    { name: "Datang langsung", jumlah: totalValue - homeValue },
    { name: "Kunjungan rumah", jumlah: homeValue },
  ];

  if (isPending) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Laporan"
          description="Rekap pelayanan dan pemeriksaan balita."
        />
        <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-4 lg:px-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-xl" />
          ))}
        </div>
        <div className="mx-4 lg:mx-6">
          <Skeleton className="h-[280px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">
          Gagal memuat data laporan.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void total.refetch();
            void homeVisits.refetch();
            void balitaTerdata.refetch();
          }}
        >
          Coba lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan"
        description="Rekap pemeriksaan balita dan jangkauan kunjungan rumah."
        actions={
          <>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => window.print()}>
              <IconPrinter />
              Cetak
            </Button>
          </>
        }
      />

      <StatCards cards={cards} />

      <div className="mx-4 lg:mx-6">
        <VisitTypeChart data={visitTypes} />
      </div>

      <div className="mx-4 text-xs text-muted-foreground lg:mx-6">
        Seluruh angka dihitung dari endpoint backend sesuai periode yang
        dipilih.
      </div>
    </div>
  );
}
