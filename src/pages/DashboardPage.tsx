import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  IconCalendarEvent,
  IconHomeHeart,
  IconStethoscope,
  IconUsersGroup,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/posyandu/page-header";
import { StatCards, type StatCardData } from "@/components/posyandu/stat-cards";
import { RecentScreeningsTable } from "@/components/posyandu/recent-screenings-table";
import { useAuth } from "@/hooks/useAuth";
import { apiSafe } from "@/lib/api/axios";
import { fetchCount } from "@/lib/api/count";
import {
  balitaUrl,
  wargaCountUrl,
  type ListResponse,
  type PeriksaBalita,
  type Warga,
} from "@/lib/types";

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DashboardPage() {
  const { user } = useAuth();

  const total = useQuery({
    queryKey: ["balita", "count", "all"],
    queryFn: () => fetchCount<PeriksaBalita>(balitaUrl({ take: 1 })),
  });

  const thisMonth = useQuery({
    queryKey: ["balita", "count", "month"],
    queryFn: () => {
      const now = new Date();
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      return fetchCount<PeriksaBalita>(
        balitaUrl({ from: localDate(from), to: localDate(now), take: 1 }),
      );
    },
  });

  const homeVisits = useQuery({
    queryKey: ["balita", "count", "home"],
    queryFn: () =>
      fetchCount<PeriksaBalita>(
        balitaUrl({ tipe: "Kunjungan_Rumah", take: 1 }),
      ),
  });

  const balitaTerdata = useQuery({
    queryKey: ["warga", "count", "Balita"],
    queryFn: () => fetchCount<Warga>(wargaCountUrl("Balita")),
  });

  const recent = useQuery({
    queryKey: ["balita", "recent"],
    queryFn: async () => {
      const response = await apiSafe.get<ListResponse<PeriksaBalita>>(
        balitaUrl({ take: 5 }),
      );
      if (response.error || !response.data) {
        throw new Error(response.error ?? "Gagal memuat data.");
      }
      return response.data.data;
    },
  });

  const isPending =
    total.isPending ||
    thisMonth.isPending ||
    homeVisits.isPending ||
    balitaTerdata.isPending ||
    recent.isPending;
  const isError =
    total.isError ||
    thisMonth.isError ||
    homeVisits.isError ||
    balitaTerdata.isError ||
    recent.isError;

  const cards: StatCardData[] = [
    {
      title: "Total Pemeriksaan",
      value: total.data ?? 0,
      hint: "Seluruh screening yang tercatat",
      description: "Diambil langsung dari backend",
      icon: IconStethoscope,
      tone: "primary",
    },
    {
      title: "Balita Terdata",
      value: balitaTerdata.data ?? 0,
      hint: "Warga dengan kategori balita",
      description: "Berdasarkan data warga",
      icon: IconUsersGroup,
      tone: "emerald",
    },
    {
      title: "Pemeriksaan Bulan Ini",
      value: thisMonth.data ?? 0,
      hint: "Kegiatan posyandu bulan berjalan",
      description: "Dihitung backend dari tanggal survey",
      icon: IconCalendarEvent,
      tone: "amber",
    },
    {
      title: "Kunjungan Rumah",
      value: homeVisits.data ?? 0,
      hint: "Pelayanan langsung ke rumah warga",
      description: "Dari total seluruh pemeriksaan",
      icon: IconHomeHeart,
      tone: "rose",
    },
  ];

  const greeting = React.useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat pagi";
    if (hour < 15) return "Selamat siang";
    if (hour < 19) return "Selamat sore";
    return "Selamat malam";
  }, []);

  const displayName =
    user?.fullname?.trim() || user?.username || "Petugas Posyandu";

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  if (isPending) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description="Ringkasan pelayanan dan pemeriksaan balita."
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
          Gagal memuat data dashboard.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void total.refetch();
            void thisMonth.refetch();
            void homeVisits.refetch();
            void balitaTerdata.refetch();
            void recent.refetch();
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
        title="Dashboard"
        description={`${greeting}, ${displayName}. ${todayLabel}.`}
      />

      <StatCards cards={cards} />

      <RecentScreeningsTable records={recent.data ?? []} />
    </div>
  );
}
