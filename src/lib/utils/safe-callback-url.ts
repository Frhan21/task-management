const FALLBACK = "/dashboard";

// Tujuan setelah login berasal dari query string, jadi bisa ditulis siapa pun. Browser membaca
// "//situs" dan "/\situs" sebagai origin lain; karena itu URL di-resolve, bukan dicek awalannya.
export function safeCallbackUrl(raw: string | null, origin: string) {
  if (!raw) return FALLBACK;
  try {
    const url = new URL(raw, origin);
    // "/.//situs" lolos sebagai origin sendiri, tetapi path hasilnya kembali menjadi "//situs".
    if (url.origin !== origin || url.pathname.startsWith("//")) return FALLBACK;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return FALLBACK;
  }
}
