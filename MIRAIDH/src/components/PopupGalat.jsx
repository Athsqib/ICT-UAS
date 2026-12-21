import { useEffect } from 'react'

// Popup merah di bagian atas layar, hilang otomatis setelah beberapa detik.
// Pemakaian: <PopupGalat pesan={popup} onTutup={() => setPopup('')} />
export default function PopupGalat({ pesan, onTutup, durasi = 5000 }) {
  useEffect(() => {
    if (!pesan) return undefined
    const timer = setTimeout(onTutup, durasi)
    return () => clearTimeout(timer)
  }, [pesan, durasi, onTutup])

  if (!pesan) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 flex justify-center px-4 print:hidden">
      <div
        role="alert"
        aria-live="assertive"
        className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border border-red-300 bg-red-600 px-4 py-3 text-white shadow-xl"
      >
        <span className="mt-0.5 shrink-0 text-lg leading-none" aria-hidden="true">⚠</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Data belum lengkap</p>
          <p className="mt-0.5 text-sm leading-5 text-red-50">{pesan}</p>
        </div>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup pesan"
          className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-base hover:bg-red-700"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
