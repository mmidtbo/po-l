import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  IconArrowRight,
  IconCheck,
  IconId,
  IconSearch,
  IconUserPlus,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/posyandu/page-header";
import { apiSafe } from "@/lib/api/axios";
import {
  GOLONGAN_DARAH_OPTIONS,
  JENIS_KELAMIN_LABELS,
  KATEGORI_WARGA_LABELS,
  KATEGORI_WARGA_OPTIONS,
  WARGA,
  formatAge,
  formatDate,
  formatDateInput,
  formatNumber,
  type CreateWargaRequest,
  type JenisKelamin,
  type KategoriWarga,
  type Warga,
  type WargaResponse,
} from "@/lib/types";
type WargaFormState = {
  no_kk: string;
  nik: string;
  nama: string;
  jenis_kelamin: JenisKelamin;
  tanggal_lahir: string;
  kategori: KategoriWarga;
  alamat_ktp: string;
  alamat_tinggal: string;
  golongan_darah: string;
  anak_ke: string;
  bb_lahir: string;
  pb_lahir: string;
};

const EMPTY_FORM: WargaFormState = {
  no_kk: "",
  nik: "",
  nama: "",
  jenis_kelamin: "P",
  tanggal_lahir: "",
  kategori: "Balita",
  alamat_ktp: "",
  alamat_tinggal: "",
  golongan_darah: "",
  anak_ke: "",
  bb_lahir: "",
  pb_lahir: "",
};

const CHECKUP_ROUTES: Partial<Record<KategoriWarga, string>> = {
  Balita: "/balita",
  Anak_Pra_Sekolah: "/prasekolah",
  Usia_Sekolah___Remaja: "/remaja",
  Usia_Dewasa: "/dewasa",
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value || "-"}</dd>
    </div>
  );
}

function WargaDetail({
  warga,
  onCheckup,
}: {
  warga: Warga;
  onCheckup?: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{warga.nama}</CardTitle>
            <CardDescription>
              NIK {warga.nik} &middot; {formatAge(warga.tanggal_lahir)}
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {KATEGORI_WARGA_LABELS[warga.kategori] ?? warga.kategori}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-6 divide-y sm:grid-cols-2 sm:divide-y-0">
          <DetailRow label="Nomor KK" value={warga.no_kk} />
          <DetailRow
            label="Jenis kelamin"
            value={JENIS_KELAMIN_LABELS[warga.jenis_kelamin]}
          />
          <DetailRow
            label="Tanggal lahir"
            value={formatDate(warga.tanggal_lahir)}
          />
          <DetailRow
            label="Golongan darah"
            value={warga.golongan_darah ?? "-"}
          />
          <DetailRow
            label="Anak ke"
            value={warga.anak_ke !== null ? warga.anak_ke : "-"}
          />
          <DetailRow
            label="BB / PB lahir"
            value={`${formatNumber(warga.bb_lahir)} kg / ${formatNumber(warga.pb_lahir)} cm`}
          />
          <DetailRow
            label="Alamat KTP"
            value={warga.alamat_ktp || "-"}
          />
          <DetailRow
            label="Alamat tinggal"
            value={warga.alamat_tinggal || warga.alamat_ktp || "-"}
          />
        </dl>
        {onCheckup && (
          <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
            <Button onClick={onCheckup}>
              Catat pemeriksaan
              <IconArrowRight />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function WargaPage() {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState("cari");

  const [searchNik, setSearchNik] = React.useState("");
  const [searchError, setSearchError] = React.useState("");

  const [form, setForm] = React.useState<WargaFormState>(EMPTY_FORM);
  const [formError, setFormError] = React.useState("");
  const [sameAddress, setSameAddress] = React.useState(false);

  const search = useMutation({
    mutationFn: async (nik: string) => {
      const response = await apiSafe.get<WargaResponse>(
        `${WARGA}/${encodeURIComponent(nik)}`,
      );
      if (response.error) throw new Error(response.error);
      const warga = response.data?.data;
      if (!warga) throw new Error("Data warga tidak ditemukan.");
      return warga;
    },
    onSuccess: () => {
      setSearchError("");
    },
    onError: (error: Error) => {
      setSearchError(error.message);
    },
  });

  const create = useMutation({
    mutationFn: async (payload: CreateWargaRequest) => {
      const response = await apiSafe.post<WargaResponse>(WARGA, payload);
      if (response.error) throw new Error(response.error);
      const warga = response.data?.data;
      if (!warga) throw new Error("Data warga tidak tersimpan.");
      return warga;
    },
    onSuccess: (warga) => {
      toast.success(`Data ${warga.nama} berhasil disimpan.`);
      setSearchNik(warga.nik);
      setForm(EMPTY_FORM);
      setSameAddress(false);
      setFormError("");
      setTab("cari");
      search.mutate(warga.nik);
    },
    onError: (error: Error) => {
      const message = /unique|conflict|already|exist/i.test(error.message)
        ? "NIK sudah terdaftar. Gunakan pencarian untuk melihat data."
        : error.message;
      setFormError(message);
      toast.error(message);
    },
  });

  function update<K extends keyof WargaFormState>(
    key: K,
    value: WargaFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const nik = searchNik.trim();
    if (!nik) {
      setSearchError("Masukkan NIK terlebih dahulu.");
      return;
    }
    if (!/^\d{16}$/.test(nik)) {
      setSearchError("NIK harus terdiri dari 16 digit angka.");
      return;
    }
    setSearchError("");
    search.mutate(nik);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const nama = form.nama.trim();
    const no_kk = form.no_kk.trim();
    const nik = form.nik.trim();
    const alamat_ktp = form.alamat_ktp.trim();
    const alamat_tinggal = sameAddress
      ? alamat_ktp
      : form.alamat_tinggal.trim();

    if (!nama) return setFormError("Nama lengkap wajib diisi.");
    if (!/^\d{16}$/.test(no_kk))
      return setFormError("Nomor KK harus terdiri dari 16 digit angka.");
    if (!/^\d{16}$/.test(nik))
      return setFormError("NIK harus terdiri dari 16 digit angka.");
    if (!form.tanggal_lahir)
      return setFormError("Tanggal lahir wajib diisi.");
    if (new Date(form.tanggal_lahir) > new Date())
      return setFormError("Tanggal lahir tidak boleh melebihi hari ini.");

    const payload: CreateWargaRequest = {
      no_kk,
      nik,
      nama,
      jenis_kelamin: form.jenis_kelamin,
      tanggal_lahir: form.tanggal_lahir,
      kategori: form.kategori,
      alamat_ktp: alamat_ktp || undefined,
      alamat_tinggal: alamat_tinggal || undefined,
      golongan_darah: form.golongan_darah || undefined,
      anak_ke: form.anak_ke ? Number(form.anak_ke) : undefined,
      bb_lahir: form.bb_lahir ? Number(form.bb_lahir) : undefined,
      pb_lahir: form.pb_lahir ? Number(form.pb_lahir) : undefined,
    };

    create.mutate(payload);
  }

  const result = search.data;
  const checkupPath = result ? CHECKUP_ROUTES[result.kategori] : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Warga"
        description="Cari data warga berdasarkan NIK atau daftarkan warga baru ke dalam sistem posyandu."
        actions={
          <Button onClick={() => setTab("tambah")}>
            <IconUserPlus />
            Tambah Warga
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="px-4 lg:px-6">
        <TabsList>
          <TabsTrigger value="cari">
            <IconSearch />
            Cari Warga
          </TabsTrigger>
          <TabsTrigger value="tambah">
            <IconUserPlus />
            Tambah Warga
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cari" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pencarian NIK</CardTitle>
              <CardDescription>
                Masukkan 16 digit NIK sesuai KTP untuk menampilkan data warga.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <IconId className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={16}
                    placeholder="Contoh: 3529010101900001"
                    value={searchNik}
                    onChange={(event) =>
                      setSearchNik(event.target.value.replace(/\D/g, ""))
                    }
                    className="pl-9 font-mono tracking-wide"
                  />
                </div>
                <Button type="submit" disabled={search.isPending}>
                  <IconSearch />
                  {search.isPending ? "Mencari..." : "Cari"}
                </Button>
              </form>
              {searchError && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {searchError}
                </p>
              )}
            </CardContent>
          </Card>

          {result && (
            <WargaDetail
              warga={result}
              onCheckup={
                checkupPath
                  ? () => navigate(`${checkupPath}?nik=${result.nik}`)
                  : undefined
              }
            />
          )}

          {!result && !searchError && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                  <IconId className="size-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">Belum ada data ditampilkan</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Cari warga menggunakan NIK, atau daftarkan warga baru melalui
                  tab Tambah Warga.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tambah" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Formulir Warga Baru</CardTitle>
              <CardDescription>
                Lengkapi data identitas warga. Kolom bertanda bintang wajib
                diisi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="nama">
                      Nama lengkap <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="nama"
                      value={form.nama}
                      onChange={(e) => update("nama", e.target.value)}
                      placeholder="Sesuai KTP"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="no_kk">
                      Nomor KK <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="no_kk"
                      inputMode="numeric"
                      maxLength={16}
                      value={form.no_kk}
                      onChange={(e) =>
                        update("no_kk", e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="16 digit"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nik">
                      NIK <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="nik"
                      inputMode="numeric"
                      maxLength={16}
                      value={form.nik}
                      onChange={(e) =>
                        update("nik", e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="16 digit"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tanggal_lahir">
                      Tanggal lahir <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="tanggal_lahir"
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      value={formatDateInput(form.tanggal_lahir)}
                      onChange={(e) =>
                        update("tanggal_lahir", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jenis_kelamin">
                      Jenis kelamin <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={form.jenis_kelamin}
                      onValueChange={(value) =>
                        update("jenis_kelamin", value as JenisKelamin)
                      }
                    >
                      <SelectTrigger id="jenis_kelamin" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="L">Laki-laki</SelectItem>
                        <SelectItem value="P">Perempuan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="kategori">
                      Kategori <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={form.kategori}
                      onValueChange={(value) =>
                        update("kategori", value as KategoriWarga)
                      }
                    >
                      <SelectTrigger id="kategori" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {KATEGORI_WARGA_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="golongan_darah">Golongan darah</Label>
                    <Select
                      value={form.golongan_darah || "unknown"}
                      onValueChange={(value) =>
                        update(
                          "golongan_darah",
                          value === "unknown" ? "" : value,
                        )
                      }
                    >
                      <SelectTrigger id="golongan_darah" className="w-full">
                        <SelectValue placeholder="Pilih (opsional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unknown">
                          Tidak diketahui
                        </SelectItem>
                        {GOLONGAN_DARAH_OPTIONS.filter(
                          (value) => value !== "-",
                        ).map((value) => (
                          <SelectItem key={value} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="anak_ke">Anak ke</Label>
                    <Input
                      id="anak_ke"
                      type="number"
                      min={1}
                      value={form.anak_ke}
                      onChange={(e) => update("anak_ke", e.target.value)}
                      placeholder="Opsional"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bb_lahir">BB lahir (kg)</Label>
                    <Input
                      id="bb_lahir"
                      type="number"
                      min={0}
                      step="0.1"
                      value={form.bb_lahir}
                      onChange={(e) => update("bb_lahir", e.target.value)}
                      placeholder="Opsional"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pb_lahir">PB lahir (cm)</Label>
                    <Input
                      id="pb_lahir"
                      type="number"
                      min={0}
                      step="0.1"
                      value={form.pb_lahir}
                      onChange={(e) => update("pb_lahir", e.target.value)}
                      placeholder="Opsional"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="alamat_ktp">Alamat KTP</Label>
                    <Textarea
                      id="alamat_ktp"
                      value={form.alamat_ktp}
                      onChange={(e) => update("alamat_ktp", e.target.value)}
                      placeholder="Alamat sesuai KTP"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label htmlFor="alamat_tinggal">Alamat tinggal</Label>
                      <label className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Checkbox
                          checked={sameAddress}
                          onCheckedChange={(checked) => {
                            const next = checked === true;
                            setSameAddress(next);
                            if (next) {
                              update("alamat_tinggal", form.alamat_ktp);
                            }
                          }}
                        />
                        Sama dengan alamat KTP
                      </label>
                    </div>
                    <Textarea
                      id="alamat_tinggal"
                      value={
                        sameAddress ? form.alamat_ktp : form.alamat_tinggal
                      }
                      onChange={(e) =>
                        update("alamat_tinggal", e.target.value)
                      }
                      disabled={sameAddress}
                      placeholder="Alamat tempat tinggal saat ini"
                    />
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-sm text-destructive">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setSameAddress(false);
                      setFormError("");
                    }}
                    disabled={create.isPending}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={create.isPending}>
                    <IconCheck />
                    {create.isPending ? "Menyimpan..." : "Simpan Data Warga"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="mt-3 text-xs text-muted-foreground">
            Data yang sudah tersimpan dapat dicari kembali melalui tab Cari
            Warga.{" "}
            <Link to="/balita" className="underline underline-offset-2">
              Lanjut ke pemeriksaan balita
            </Link>
            .
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
