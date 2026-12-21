// ============================================================
// SISTEM TAMPILAN MIRAIDH
// Semua halaman memakai gaya yang sama dari file ini.
// Ubah di sini = berubah di seluruh halaman.
// ============================================================

// Jenis huruf: dipasang di setiap halaman lewat <PageShell>.
// (Opsional) tambahkan Plus Jakarta Sans di index.html agar tampil persis desain.
export const FONT =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"

export const ui = {
  // ----- teks -----
  h1: 'text-2xl font-bold tracking-tight text-[#123A30] sm:text-[28px] md:text-[34px]',
  subjudul: 'mt-2 max-w-3xl text-sm leading-relaxed text-[#606A65]',
  h2: 'text-lg font-semibold text-[#173A30]',
  h3: 'text-base font-semibold text-[#173A30]',
  label: 'block text-sm font-semibold text-[#203B32]',
  bantuan: 'mt-2 text-xs leading-5 text-[#68766F]',
  galat: 'mt-2 text-xs font-medium text-red-600',
  labelEmas: 'text-xs font-semibold tracking-wider text-[#D3C28B]',
  tautan: 'text-xs font-semibold text-[#17634F] hover:underline',

  // ----- kartu -----
  kartu: 'rounded-2xl border border-[#D9DEDB] bg-white p-5 shadow-sm sm:p-6',
  kartuGelap: 'rounded-3xl bg-[#0B3028] p-4 shadow-lg sm:p-6',
  kartuGelapDalam: 'rounded-2xl border border-[#54766B] bg-[#19483E] p-5 text-white sm:p-6',
  kartuInfo: 'flex gap-4 rounded-2xl border border-[#C8D9D0] bg-[#EAF2ED] p-5 text-[#465B51]',
  kartuPeringatan: 'rounded-2xl border border-[#E9DDBB] bg-[#FFF8E9] p-5',

  // ----- isian & tombol -----
   input:
    'h-12 w-full rounded-xl border border-[#C9CECB] bg-white px-4 text-base text-[#263B35] outline-none sm:text-sm transition placeholder:text-[#A0AAA4] focus:border-[#17634F] focus:ring-2 focus:ring-[#17634F]/10',
  tombolUtama:
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#17634F] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#10513F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
  tombolSekunder:
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#C9CECB] bg-white px-6 text-sm font-semibold text-[#244238] transition hover:bg-[#F0F4F1]',
  tombolEmas:
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D8B96D] px-6 text-sm font-semibold text-[#173A30] transition hover:bg-[#E6CA83] active:scale-[0.98]',
  navigasiBawah:
    'mt-8 flex flex-col-reverse justify-between gap-3 border-t border-[#D9DEDB] pt-5 sm:flex-row sm:items-center',
}
