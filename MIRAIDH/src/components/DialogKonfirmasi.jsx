import { useEffect, useRef } from 'react'
import { ui } from './ui'

export default function DialogKonfirmasi({
  buka,
  judul,
  children,
  teksYa = 'Ya, Lanjutkan',
  teksBatal = 'Batal',
  onYa,
  onBatal,
}) {
  const tombolBatal = useRef(null)
  const batalRef = useRef(onBatal)
  batalRef.current = onBatal

  useEffect(() => {
    if (!buka) return undefined

    tombolBatal.current?.focus()
    const awalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const tekanTombol = (e) => {
      if (e.key === 'Escape') batalRef.current()
    }
    document.addEventListener('keydown', tekanTombol)

    return () => {
      document.removeEventListener('keydown', tekanTombol)
      document.body.style.overflow = awalOverflow
    }
  }, [buka])

  if (!buka) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B3028]/60 p-4 backdrop-blur-sm sm:items-center print:hidden"
      onClick={onBatal}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="judul-dialog"
        aria-describedby="isi-dialog"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#D9DEDB] bg-white p-6 shadow-2xl"
      >
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600"
          aria-hidden="true"
        >
          ⚠
        </div>

        <h2 id="judul-dialog" className="mt-4 text-lg font-bold text-[#123A30]">
          {judul}
        </h2>
        <div id="isi-dialog" className="mt-2 text-sm leading-6 text-[#5E6D66]">
          {children}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" ref={tombolBatal} onClick={onBatal} className={ui.tombolSekunder}>
            {teksBatal}
          </button>
          <button
            type="button"
            onClick={onYa}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
          >
            {teksYa}
          </button>
        </div>
      </div>
    </div>
  )
}
