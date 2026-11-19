function isKunjunganRumah(value: unknown): boolean {
  if (!value) return false;
  return /kunjungan[\s_-]*rumah/i.test(String(value));
}

/** Label tampilan untuk tipe kunjungan yang berasal dari backend. */
export function normalizeTipeKunjungan(value: unknown): string {
  return isKunjunganRumah(value) ? "Kunjungan Rumah" : "Datang Langsung";
}
