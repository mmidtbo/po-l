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
  PRASEKOLAH,
  TIPE_KUNJUNGAN_OPTIONS,
  WARGA,
  type CreatePeriksaPraSekolahRequest,
  type TipeKunjungan,
  type Warga,
  type WargaResponse,
} from "@/lib/types";

type FormState = {
  nik: string;
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: TipeKunjungan;
  berat_badan: string;
  tinggi_badan: string;
  lika: string;
  lingkar_perut: string;
};

function todayInput(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeInitialState(initialNik = ""): FormState {
  return {
    nik: initialNik,
    tanggal_survey: todayInput(),
    periode_survey: new Date().toISOString().slice(0, 7),
    tipe_kunjungan: "Datang_Langsung",
    berat_badan: "",
    tinggi_badan: "",
    lika: "",
    lingkar_perut: "",
  };
}

export function PraSekolahScreeningForm({
  initialNik = "",
  onSaved,
  onCancel,
}: {
  initialNik?: string;
  onSaved: () => void;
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
      payload: CreatePeriksaPraSekolahRequest;
    }) => {
      const response = await apiSafe.post(
        `${PRASEKOLAH}/${encodeURIComponent(nik)}/screening`,
        payload,
      );
      if (response.error) throw new Error(response.error);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Pemeriksaan pra sekolah berhasil disimpan.");
      onSaved();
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

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");

    if (!/^\d{16}$/.test(form.nik)) {
      return setFormError("NIK anak harus terdiri dari 16 digit angka.");
    }
    if (!form.tanggal_survey) {
      return setFormError("Tanggal survey wajib diisi.");
    }
    if (!form.periode_survey.trim()) {
      return setFormError("Periode survey wajib diisi.");
    }
    if (!form.berat_badan || Number(form.berat_badan) <= 0) {
      return setFormError("Berat badan harus lebih dari 0.");
    }
    if (!form.tinggi_badan || Number(form.tinggi_badan) <= 0) {
      return setFormError("Tinggi badan harus lebih dari 0.");
    }

    const payload: CreatePeriksaPraSekolahRequest = {
      tanggal_survey: form.tanggal_survey,
      periode_survey: form.periode_survey.trim(),
      tipe_kunjungan: form.tipe_kunjungan,
      berat_badan: Number(form.berat_badan),
      tinggi_badan: Number(form.tinggi_badan),
      lika: form.lika ? Number(form.lika) : undefined,
      lingkar_perut: form.lingkar_perut
        ? Number(form.lingkar_perut)
        : undefined,
    };

    create.mutate({ nik: form.nik, payload });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Identitas pemeriksaan</h3>
          <p className="text-sm text-muted-foreground">
            Cari NIK untuk mengenali anak pra sekolah.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="prasekolah-nik">
              NIK anak <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <IconId className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="prasekolah-nik"
                  inputMode="numeric"
                  maxLength={16}
                  value={form.nik}
                  onChange={(event) => {
                    setField("nik", event.target.value.replace(/\D/g, ""));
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
                  {foundWarga.kategori === "Anak_Pra_Sekolah"
                    ? "Anak Pra Sekolah"
                    : foundWarga.kategori}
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
            <Label htmlFor="prasekolah-tanggal_survey">
              Tanggal survey <span className="text-destructive">*</span>
            </Label>
            <Input
              id="prasekolah-tanggal_survey"
              type="date"
              max={todayInput()}
              value={form.tanggal_survey}
              onChange={(event) =>
                setField("tanggal_survey", event.target.value)
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prasekolah-periode_survey">
              Periode survey <span className="text-destructive">*</span>
            </Label>
            <Input
              id="prasekolah-periode_survey"
              value={form.periode_survey}
              onChange={(event) =>
                setField("periode_survey", event.target.value)
              }
              placeholder="Contoh: 2026-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prasekolah-tipe_kunjungan">Tipe kunjungan</Label>
            <Select
              value={form.tipe_kunjungan}
              onValueChange={(value) =>
                setField("tipe_kunjungan", value as TipeKunjungan)
              }
            >
              <SelectTrigger id="prasekolah-tipe_kunjungan" className="w-full">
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="prasekolah-berat_badan">
              Berat badan (kg) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="prasekolah-berat_badan"
              type="number"
              min={0}
              step="0.1"
              value={form.berat_badan}
              onChange={(event) => setField("berat_badan", event.target.value)}
              placeholder="0.0"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prasekolah-tinggi_badan">
              Tinggi badan (cm) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="prasekolah-tinggi_badan"
              type="number"
              min={0}
              step="0.1"
              value={form.tinggi_badan}
              onChange={(event) => setField("tinggi_badan", event.target.value)}
              placeholder="0.0"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prasekolah-lika">LIKA (cm)</Label>
            <Input
              id="prasekolah-lika"
              type="number"
              min={0}
              step="0.1"
              value={form.lika}
              onChange={(event) => setField("lika", event.target.value)}
              placeholder="0.0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prasekolah-lingkar_perut">Lingkar perut (cm)</Label>
            <Input
              id="prasekolah-lingkar_perut"
              type="number"
              min={0}
              step="0.1"
              value={form.lingkar_perut}
              onChange={(event) =>
                setField("lingkar_perut", event.target.value)
              }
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
