import { useId } from 'react'
import logoMiraidh from '../assets/logo-miraidh.png'
import { FONT, ui } from './ui'

/* ---------- Logo MIRAIDH (satu-satunya sumber logo di seluruh web) ---------- */
export function Logo({ subtitle = false }) {
  return (
    <a href="/" aria-label="MIRAIDH — kembali ke beranda" className="flex items-center gap-2.5">
      <img src={logoMiraidh} alt="" className="h-9 w-9 shrink-0" />
      <span className="leading-none">
        <span className="block text-base font-bold tracking-wide text-white">MIRAIDH</span>
        {subtitle && (
          <span className="mt-1 block text-[9px] font-medium tracking-wider text-[#C8D6CE]">
            ILMU WARIS SYARIAH
          </span>
        )}
      </span>
    </a>
  )
}

/* ---------- Header halaman (tinggi, lebar, dan posisi sama di semua halaman) ---------- */
// kiri: tombol kembali | tengah: logo | kanan: "Langkah x dari 5" atau tombol aksi
export function PageHeader({ backLabel, backHref, step, right }) {
  return (
    <header className="h-16 bg-[#0B3028] text-white print:hidden">
      <div className="mx-auto grid h-full w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 sm:px-6">
        <div className="min-w-0 justify-self-start">
          {backHref && (
            <a
              href={backHref}
              className="-ml-2 inline-flex min-h-10 items-center gap-2 px-2 text-sm font-medium text-[#DCE8E1] transition hover:text-[#D8B96D]"
            >
              <span className="text-lg leading-none">←</span>
              <span className="hidden sm:inline">{backLabel}</span>
            </a>
          )}
        </div>

        <Logo />


        <div className="justify-self-end whitespace-nowrap text-xs font-medium text-[#D8B96D] sm:text-sm">
          {right ??
            (step ? (
              <>
                <span className="sm:hidden">{step}/5</span>
                <span className="hidden sm:inline">Langkah {step} dari 5</span>
              </>
            ) : null)}
        </div>
      </div>
    </header>
  )
}

/* ---------- Kerangka halaman ---------- */
export function PageShell({ children }) {
  return (
    <div
      className="min-h-screen bg-[#F7F8F7] text-[#173A30] print:bg-white"
      style={{ fontFamily: FONT }}
    >
      {children}
    </div>
  )
}

// Lebar isi halaman sama dengan lebar header. narrow = khusus halaman form pendek (Biodata).
export function PageMain({ children, narrow = false }) {
  return (
    <main
      className={`mx-auto w-full px-5 pb-12 pt-8 sm:px-6 md:pt-10 ${
        narrow ? 'max-w-2xl' : 'max-w-6xl'
      }`}
    >
      {children}
    </main>
  )
}

/* ---------- Progress 5 langkah (aktif: 1 sampai 5) ---------- */
const LANGKAH = ['Biodata', 'Ahli Waris', 'Harta', 'Pengurangan', 'Konfirmasi']

export function StepProgress({ aktif }) {
  return (
    <nav
      aria-label="Langkah pengisian"
      className="mb-6 flex items-center rounded-2xl border border-[#D9DEDB] bg-white px-3 py-3 shadow-sm sm:mb-8 sm:px-5 sm:py-4"
    >
      {LANGKAH.map((nama, index) => {
        const nomor = index + 1
        const selesai = nomor < aktif
        const sedang = nomor === aktif

        return (
          <div key={nama} className={`flex items-center ${index < 4 ? 'flex-1' : ''}`}>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  sedang
                    ? 'bg-[#17634F] text-white'
                    : selesai
                      ? 'bg-[#E2F0EA] text-[#17634F]'
                      : 'border border-[#C9D0CC] bg-[#F1F5F2] text-[#52615B]'
                }`}
              >
                {selesai ? '✓' : nomor}
              </span>
              <span
                className={`hidden text-xs sm:inline ${
                  sedang ? 'font-semibold text-[#17634F]' : 'text-[#4D5752]'
                }`}
              >
                {nama}
              </span>
            </div>
            {index < 4 && <div className="mx-2 h-px min-w-3 flex-1 bg-[#D6DDDA] sm:mx-3" />}
          </div>
        )
      })}
    </nav>
  )
}

/* ---------- Judul + keterangan halaman ---------- */
export function PageTitle({ judul, children }) {
  return (
    <div className="mb-6 sm:mb-7">
      <h1 className={ui.h1}>{judul}</h1>
      {children && <p className={ui.subjudul}>{children}</p>}
    </div>
  )
}

/* ---------- Isian Rupiah (dipakai di halaman Harta dan Pengurangan) ---------- */
export function FieldRupiah({ label, bantuan, nilai, onUbah, badge, children }) {
  const id = useId()
  const angka = String(nilai ?? '').replace(/\D/g, '')

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} className={ui.label}>
          {label}
        </label>
        {badge && (
          <span className="shrink-0 rounded-full bg-[#E0EEE6] px-3 py-1 text-xs font-semibold text-[#174C3D]">
            {badge}
          </span>
        )}
      </div>

      <div className="relative mt-2">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#48534E]">Rp</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={angka ? Number(angka).toLocaleString('id-ID') : ''}
          onChange={(e) => onUbah(e.target.value.replace(/\D/g, '').slice(0, 15))}
          placeholder="0"
          className={`${ui.input} pl-12`}
        />
      </div>

      {bantuan && <p className={ui.bantuan}>{bantuan}</p>}
      {children}
    </div>
  )
}
