import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { IconCheck, IconId, IconSearch } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiSafe } from "@/lib/api/axios";
import {
  BALITA,
  TIPE_KUNJUNGAN_OPTIONS,
  WARGA,
  type CreatePeriksaBalitaRequest,
  type TipeKunjungan,
  type Warga,
  type WargaResponse,
} from "@/lib/types";

type FormState = {
  nik: string;
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: TipeKunjungan;
  bb_terkini: string;
  pb_terkini: string;
  lika: string;
  lila: string;
};

function todayInput(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeInitialState(initialNik = ""): FormState {
  return {
    nik: initialNik,
    tanggal_survey: todayInput(),
    periode_survey: "",
    tipe_kunjungan: "Datang_Langsung",
    bb_terkini: "",
    pb_terkini: "",
    lika: "",
    lila: "",
  };
}

export function ScreeningForm({
  initialNik = "",
  onSaved,
  onCancel,
}: {
  initialNik?: string;
  onSaved: (warga: Warga | null) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = React.useState<FormState>(() =>
    makeInitialState(initialNik),
  );
  const [foundWarga, setFoundWarga] = React.useState<Warga | null>(null);
  const [lookupError, setLookupError] = React.useState("");
  const [formError, setFormError] = React.useState("");

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const lookup = useMutation({
    mutationFn: async (nik: string) => {
      const response = await apiSafe.get<WargaResponse>(
        `${WARGA}/${encodeURIComponent(nik)}`,
      );
      if (response.error) throw new Error(response.error);
      if (!response.data?.data) throw new Error("Data warga tidak ditemukan.");
      return response.data.data;
    },
    onSuccess: (warga) => {
      setFoundWarga(warga);
      setLookupError("");
    },
    onError: (error: Error) => {
      setFoundWarga(null);
      setLookupError(error.message);
    },
  });

  React.useEffect(() => {
    if (initialNik && /^\d{16}$/.test(initialNik)) {
      lookup.mutate(initialNik);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNik]);

  const create = useMutation({
    mutationFn: async ({
      nik,
      payload,
    }: {
      nik: string;
      payload: CreatePeriksaBalitaRequest;
    }) => {
      const response = await apiSafe.post(
        `${BALITA}/${encodeURIComponent(nik)}/screening`,
        payload,
      );
      if (response.error) throw new Error(response.error);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Pemeriksaan balita berhasil disimpan.");
      onSaved(foundWarga);
    },
    onError: (error: Error) => {
      setFormError(error.message);
      toast.error(error.message);
    },
  });

  function handleLookup() {
    setLookupError("");
    if (!/^\d{16}$/.test(form.nik)) {
      setLookupError("NIK harus terdiri dari 16 digit angka.");
      setFoundWarga(null);
      return;
    }
    lookup.mutate(form.nik);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!/^\d{16}$/.test(form.nik)) {
      return setFormError("NIK balita harus terdiri dari 16 digit angka.");
    }
    if (!form.tanggal_survey) {
      return setFormError("Tanggal survey wajib diisi.");
    }

    const payload: CreatePeriksaBalitaRequest = {
      tanggal_survey: form.tanggal_survey,
      periode_survey: form.periode_survey.trim() || undefined,
      tipe_kunjungan: form.tipe_kunjungan,
      bb_terkini: form.bb_terkini ? Number(form.bb_terkini) : undefined,
      pb_terkini: form.pb_terkini ? Number(form.pb_terkini) : undefined,
      lika: form.lika ? Number(form.lika) : undefined,
      lila: form.lila ? Number(form.lila) : undefined,
    };

    create.mutate({ nik: form.nik, payload });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Identitas pemeriksaan</h3>
          <p className="text-sm text-muted-foreground">
            Cari NIK untuk mengenali balita. Usia akan dihitung otomatis oleh
            backend.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="screening-nik">
              NIK balita <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <IconId className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="screening-nik"
                  inputMode="numeric"
                  maxLength={16}
                  value={form.nik}
                  onChange={(e) => {
                    setField("nik", e.target.value.replace(/\D/g, ""));
                    setFoundWarga(null);
                  }}
                  placeholder="16 digit NIK"
                  className="pl-9 font-mono"
                  required
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleLookup}
                disabled={lookup.isPending}
              >
                <IconSearch />
                {lookup.isPending ? "Mencari..." : "Cek NIK"}
              </Button>
            </div>
            {foundWarga && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="secondary">{foundWarga.nama}</Badge>
                <span className="text-muted-foreground">
                  {foundWarga.jenis_kelamin === "L"
                    ? "Laki-laki"
                    : "Perempuan"}
                </span>
              </div>
            )}
            {lookupError && (
              <p role="alert" className="text-sm text-destructive">
                {lookupError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tanggal_survey">
              Tanggal survey <span className="text-destructive">*</span>
            </Label>
            <Input
              id="tanggal_survey"
              type="date"
              max={todayInput()}
              value={form.tanggal_survey}
              onChange={(e) => setField("tanggal_survey", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="periode_survey">Periode survey</Label>
            <Input
              id="periode_survey"
              value={form.periode_survey}
              onChange={(e) => setField("periode_survey", e.target.value)}
              placeholder={`Contoh: ${new Date().toISOString().slice(0, 7)}`}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipe_kunjungan">Tipe kunjungan</Label>
            <Select
              value={form.tipe_kunjungan}
              onValueChange={(value) =>
                setField("tipe_kunjungan", value as TipeKunjungan)
              }
            >
              <SelectTrigger id="tipe_kunjungan" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPE_KUNJUNGAN_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="space-y-4 border-t pt-6">
        <div>
          <h3 className="text-sm font-semibold">Hasil pengukuran</h3>
          <p className="text-sm text-muted-foreground">
            Isi hasil penimbangan dan pengukuran pada kunjungan ini.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="bb_terkini">Berat badan (kg)</Label>
            <Input
              id="bb_terkini"
              type="number"
              min={0}
              step="0.1"
              value={form.bb_terkini}
              onChange={(e) => setField("bb_terkini", e.target.value)}
              placeholder="0.0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pb_terkini">Panjang/tinggi (cm)</Label>
            <Input
              id="pb_terkini"
              type="number"
              min={0}
              step="0.1"
              value={form.pb_terkini}
              onChange={(e) => setField("pb_terkini", e.target.value)}
              placeholder="0.0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lika">LIKA (cm)</Label>
            <Input
              id="lika"
              type="number"
              min={0}
              step="0.1"
              value={form.lika}
              onChange={(e) => setField("lika", e.target.value)}
              placeholder="0.0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lila">LILA (cm)</Label>
            <Input
              id="lila"
              type="number"
              min={0}
              step="0.1"
              value={form.lila}
              onChange={(e) => setField("lila", e.target.value)}
              placeholder="0.0"
            />
          </div>
        </div>
      </section>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={create.isPending}
        >
          Batal
        </Button>
        <Button type="submit" disabled={create.isPending}>
          <IconCheck />
          {create.isPending ? "Menyimpan..." : "Simpan Pemeriksaan"}
        </Button>
      </div>
    </form>
  );
}
