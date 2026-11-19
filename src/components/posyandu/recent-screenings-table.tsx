import { Link } from "react-router-dom";
import { IconStethoscope } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { normalizeTipeKunjungan } from "@/lib/screening";
import { formatDate, formatNumber, type PeriksaBalita } from "@/lib/types";

export function RecentScreeningsTable({
  records,
}: {
  records: PeriksaBalita[];
}) {
  return (
    <Card className="mx-4 lg:mx-6">
      <CardHeader>
        <CardTitle>Pemeriksaan Terbaru</CardTitle>
        <CardDescription>
          Riwayat screening balita yang terakhir dicatat
        </CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" asChild>
            <Link to="/balita">Lihat semua</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {records.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconStethoscope />
              </EmptyMedia>
              <EmptyTitle>Belum ada pemeriksaan</EmptyTitle>
              <EmptyDescription>
                Tambahkan data pemeriksaan balita untuk mulai melihat riwayat
                di sini.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Tanggal survey</TableHead>
                  <TableHead>Balita</TableHead>
                  <TableHead className="text-right">Usia</TableHead>
                  <TableHead className="text-right">BB / PB</TableHead>
                  <TableHead>Kunjungan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(record.tanggal_survey)}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {record.warga?.nama ?? "Warga terdaftar"}
                      </div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {record.warga?.nik ?? record.warga_id.slice(0, 8)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {record.usia_bulan !== null &&
                      record.usia_bulan !== undefined
                        ? `${record.usia_bulan} bln`
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(record.bb_terkini)} kg /{" "}
                      {formatNumber(record.pb_terkini)} cm
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {normalizeTipeKunjungan(record.tipe_kunjungan)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
