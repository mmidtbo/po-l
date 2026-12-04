export const URL = import.meta.env.VITE_URL ?? "/v1/api";

export const AUTH_ME = `${URL}/auth/me`;
export const REFRESH_TOKEN = `${URL}/token`;
export const LOGIN = `${URL}/auth/login`;
export const REGISTER = `${URL}/auth`;
export const LOGOUT = `${URL}/auth/current`;
export const AUTH_CURRENT = `${URL}/auth/current`;
export const AUTH_NAME = `${URL}/auth/name`;
export const AUTH_DELETE_ACCOUNT = `${URL}/auth/delete_account`;
export const AUTH_USERS = `${URL}/auth`;
export const WARGA = `${URL}/warga`;
export const BALITA = `${URL}/balita`;
export const PRASEKOLAH = `${URL}/prasekolah`;
export const DEWASA = `${URL}/dewasa`;
export const REMAJA = `${URL}/remaja`;

/* -------------------------------------------------------------------------- */
/*                                   Auth                                     */
/* -------------------------------------------------------------------------- */

export type User = {
  id: string;
  /** Backend menyimpan email pada kolom `username`. */
  username: string;
  fullname?: string | null;
  created_at?: string | null;
};

export type AuthUserResponse = {
  data: User;
  status_code: number;
};

export type SignOutResponse = {
  data: string;
  status_code: number;
};

export type RefreshTokenResponse = {
  data: string;
  status_code: number;
};

/* -------------------------------------------------------------------------- */
/*                            Umum / pagination                               */
/* -------------------------------------------------------------------------- */

export type PaginationMeta = {
  page: number;
  take: number;
  total: number;
  total_pages: number;
};

export type ListResponse<T> = {
  data: T[];
  meta: PaginationMeta;
  status_code: number;
};

export type CountResponse = {
  data: unknown;
  status_code: number;
};

/* -------------------------------------------------------------------------- */
/*                                   Warga                                    */
/* -------------------------------------------------------------------------- */

export type JenisKelamin = "L" | "P";

export const JENIS_KELAMIN_LABELS: Record<JenisKelamin, string> = {
  L: "Laki-laki",
  P: "Perempuan",
};

export type KategoriWarga =
  | "Ibu_Hamil"
  | "Ibu_Bersalin_Nifas"
  | "Balita"
  | "Anak_Pra_Sekolah"
  | "Usia_Sekolah___Remaja"
  | "Usia_Dewasa"
  | "Lansia";

export const KATEGORI_WARGA_OPTIONS: {
  value: KategoriWarga;
  label: string;
}[] = [
  { value: "Ibu_Hamil", label: "Ibu Hamil" },
  { value: "Ibu_Bersalin_Nifas", label: "Ibu Bersalin/Nifas" },
  { value: "Balita", label: "Balita" },
  { value: "Anak_Pra_Sekolah", label: "Anak Pra Sekolah" },
  { value: "Usia_Sekolah___Remaja", label: "Usia Sekolah & Remaja" },
  { value: "Usia_Dewasa", label: "Usia Dewasa" },
  { value: "Lansia", label: "Lansia" },
];

export const KATEGORI_WARGA_LABELS: Record<string, string> = Object.fromEntries(
  KATEGORI_WARGA_OPTIONS.map((o) => [o.value, o.label]),
);

export const GOLONGAN_DARAH_OPTIONS = ["A", "B", "AB", "O", "-"];

export type Warga = {
  id: string;
  no_kk: string;
  nik: string;
  nama: string;
  jenis_kelamin: JenisKelamin;
  tanggal_lahir: string;
  alamat_ktp?: string | null;
  alamat_tinggal?: string | null;
  kategori: KategoriWarga;
  created_at?: string | null;
  golongan_darah?: string | null;
  anak_ke?: number | null;
  bb_lahir?: number | string | null;
  pb_lahir?: number | string | null;
};

/** Ringkasan warga yang ikut di-join pada endpoint pemeriksaan balita. */
export type WargaRingkas = Pick<
  Warga,
  "id" | "nik" | "nama" | "jenis_kelamin" | "tanggal_lahir" | "kategori"
>;

export type WargaResponse = {
  data: Warga;
  status_code: number;
};

export type CreateWargaRequest = {
  no_kk: string;
  nik: string;
  nama: string;
  jenis_kelamin: JenisKelamin;
  tanggal_lahir: string;
  alamat_ktp?: string;
  alamat_tinggal?: string;
  kategori: KategoriWarga;
  golongan_darah?: string;
  anak_ke?: number;
  bb_lahir?: number;
  pb_lahir?: number;
};

/* -------------------------------------------------------------------------- */
/*                            Pemeriksaan Balita                              */
/* -------------------------------------------------------------------------- */

export type TipeKunjungan = "Datang_Langsung" | "Kunjungan_Rumah";

export const TIPE_KUNJUNGAN_OPTIONS: {
  value: TipeKunjungan;
  label: string;
}[] = [
  { value: "Datang_Langsung", label: "Datang Langsung" },
  { value: "Kunjungan_Rumah", label: "Kunjungan Rumah" },
];

export type PeriksaBalita = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey?: string | null;
  tipe_kunjungan?: TipeKunjungan | string | null;
  /** Diisi backend. Frontend hanya menampilkan. */
  usia_bulan?: number | null;
  bb_terkini?: number | string | null;
  pb_terkini?: number | string | null;
  lika?: number | string | null;
  lila?: number | string | null;
  kategori_pb_u?: string | null;
  label_pb_u?: string | null;
  kategori_bb_u?: string | null;
  label_bb_u?: string | null;
  kategori_bb_tb?: string | null;
  label_bb_tb?: string | null;
  /** Shown only when the backend includes it in the list response. */
  kategori_lika?: string | null;
  kategori_lila?: string | null;
  warga?: WargaRingkas | null;
};

export type CreatePeriksaBalitaRequest = {
  tanggal_survey: string;
  periode_survey?: string;
  tipe_kunjungan?: TipeKunjungan;
  bb_terkini?: number;
  pb_terkini?: number;
  lika?: number;
  lila?: number;
};

export type BalitaQuery = {
  q?: string;
  tipe?: TipeKunjungan;
  page?: number;
  take?: number;
};

/** Susun query string untuk GET /balita di backend. */
export function balitaUrl(params: BalitaQuery = {}): string {
  const search = new URLSearchParams();
  const q = params.q?.trim();
  if (q) search.set("q", q);
  if (params.tipe) search.set("tipe", params.tipe);
  search.set("page", String(params.page ?? 1));
  search.set("take", String(params.take ?? 10));
  return `${BALITA}?${search.toString()}`;
}

export type PeriksaPraSekolah = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey?: string | null;
  tipe_kunjungan?: TipeKunjungan | string | null;
  /** Backend uses `lika` for LIKA. */
  lika?: number | string | null;
  /** Shown only when the backend includes it in the list response. */
  kategori_lika?: string | null;
  berat_badan?: number | string | null;
  tinggi_badan?: number | string | null;
  lingkar_perut?: number | string | null;
  nilai_imt?: number | string | null;
  keterangan_imt?: string | null;
  warga?: WargaRingkas | null;
};

export type CreatePeriksaPraSekolahRequest = {
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: TipeKunjungan;
  berat_badan: number;
  tinggi_badan: number;
  lika?: number;
  lingkar_perut?: number;
};

export type PraSekolahQuery = {
  q?: string;
  tipe?: TipeKunjungan;
  page?: number;
  take?: number;
};

export type PraSekolahListResponse = ListResponse<PeriksaPraSekolah>;

export function prasekolahUrl(params: PraSekolahQuery = {}): string {
  const search = new URLSearchParams();
  const q = params.q?.trim();
  if (q) search.set("q", q);
  if (params.tipe) search.set("tipe", params.tipe);
  search.set("page", String(params.page ?? 1));
  search.set("take", String(params.take ?? 10));
  return `${PRASEKOLAH}?${search.toString()}`;
}

/* -------------------------------------------------------------------------- */
/*                             Pemeriksaan Dewasa                             */
/* -------------------------------------------------------------------------- */

export type PeriksaDewasa = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey?: string | null;
  tipe_kunjungan?: TipeKunjungan | string | null;
  berat_badan?: number | string | null;
  tinggi_badan?: number | string | null;
  lila?: number | string | null;
  kategori_lila?: string | null;
  lingkar_perut?: number | string | null;
  nilai_imt?: number | string | null;
  keterangan_imt?: string | null;
  warga?: WargaRingkas | null;
};

export type CreatePeriksaDewasaRequest = {
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: TipeKunjungan;
  berat_badan: number;
  tinggi_badan: number;
  lila?: number;
  lingkar_perut?: number;
};

export type DewasaQuery = {
  q?: string;
  tipe?: TipeKunjungan;
  page?: number;
  take?: number;
};

export type DewasaListResponse = ListResponse<PeriksaDewasa>;

export function dewasaUrl(params: DewasaQuery = {}): string {
  const search = new URLSearchParams();
  const q = params.q?.trim();
  if (q) search.set("q", q);
  if (params.tipe) search.set("tipe", params.tipe);
  search.set("page", String(params.page ?? 1));
  search.set("take", String(params.take ?? 10));
  return `${DEWASA}?${search.toString()}`;
}

/* -------------------------------------------------------------------------- */
/*                             Pemeriksaan Remaja                             */
/* -------------------------------------------------------------------------- */

export type PeriksaRemaja = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey?: string | null;
  tipe_kunjungan?: TipeKunjungan | string | null;
  berat_badan?: number | string | null;
  tinggi_badan?: number | string | null;
  lila?: number | string | null;
  kategori_lila?: string | null;
  lingkar_perut?: number | string | null;
  nilai_imt?: number | string | null;
  keterangan_imt?: string | null;
  warga?: WargaRingkas | null;
};

export type CreatePeriksaRemajaRequest = {
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: TipeKunjungan;
  berat_badan: number;
  tinggi_badan: number;
  lila?: number;
  lingkar_perut?: number;
};

export type RemajaQuery = {
  q?: string;
  tipe?: TipeKunjungan;
  page?: number;
  take?: number;
};

export type RemajaListResponse = ListResponse<PeriksaRemaja>;

export function remajaUrl(params: RemajaQuery = {}): string {
  const search = new URLSearchParams();
  const q = params.q?.trim();
  if (q) search.set("q", q);
  if (params.tipe) search.set("tipe", params.tipe);
  search.set("page", String(params.page ?? 1));
  search.set("take", String(params.take ?? 10));
  return `${REMAJA}?${search.toString()}`;
}

export function wargaCountUrl(kategori: KategoriWarga): string {
  const search = new URLSearchParams({ kategori, page: "1", take: "1" });
  return `${WARGA}?${search.toString()}`;
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function formatNumber(value: unknown, fractionDigits = 1): string {
  const n = toNumber(value);
  if (n === null) return "-";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: fractionDigits,
  }).format(n);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(date);
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDateInput(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

/** Usia dalam bulan, dihitung dari tanggal lahir sampai tanggal acuan. */
export function ageInMonths(
  birthDate: string | null | undefined,
  at: Date = new Date(),
): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  let months =
    (at.getFullYear() - birth.getFullYear()) * 12 +
    (at.getMonth() - birth.getMonth());
  if (at.getDate() < birth.getDate()) months -= 1;
  return Math.max(0, months);
}

export function formatAge(birthDate: string | null | undefined): string {
  const months = ageInMonths(birthDate);
  if (months === null) return "-";
  if (months < 1) return "Baru lahir";
  if (months < 12) return `${months} bulan`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest ? `${years} tahun ${rest} bulan` : `${years} tahun`;
}

export function initials(name: string | null | undefined): string {
  if (!name) return "P";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
