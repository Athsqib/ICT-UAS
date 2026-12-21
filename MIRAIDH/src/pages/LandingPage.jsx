import { useState } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { Logo } from '../components/Layout'
import { FONT } from '../components/ui'
import heroGeometri from '../assets/hero-geometri.png'

function LandingPage() {
  const { resetSimulation } = useSimulation()
  const [menuTerbuka, setMenuTerbuka] = useState(false)

  const tautanMenu = [
    { href: '#beranda', teks: 'Beranda' },
    { href: '#tentang', teks: 'Tentang Waris' },
    { href: '#panduan', teks: 'Panduan' },
  ]

  // Setiap perhitungan baru dimulai dari data kosong
  const mulaiBaru = (e) => {
    e.preventDefault()
    resetSimulation()
    window.location.href = '/biodata'
  }

  const nilaiUtama = [
    {
      icon: '⚖',
      title: 'Menjaga Hak Ahli Waris',
      description:
        'Memastikan setiap anggota keluarga yang berhak menerima porsi sesuai ketentuan syariat tanpa ada yang terabaikan.',
    },
    {
      icon: '♡',
      title: 'Menjaga Harmoni Keluarga',
      description:
        'Rincian perhitungan yang transparan membantu keluarga bermusyawarah dengan tenang dan menghindari perselisihan.',
    },
    {
      icon: '☪',
      title: 'Menjalankan Ketentuan Syariat',
      description:
        'Menunaikan perintah Allah SWT dalam pengelolaan harta peninggalan sehingga membawa keberkahan bagi keluarga.',
    },
  ]

  const langkahSimulasi = [
    {
      number: '01',
      icon: '✎',
      title: 'Masukkan Data',
      description:
        'Isi data ahli waris yang masih hidup, total estimasi harta peninggalan, serta pengurangan seperti biaya jenazah, utang, dan wasiat.',
    },
    {
      number: '02',
      icon: '⌘',
      title: 'Proses Perhitungan',
      description:
        'Sistem mengevaluasi ahli waris yang berhak, aturan penghalang (hijab), bagian tetap, serta sisa harta (ashabah) sesuai kaidah faraid.',
    },
    {
      number: '03',
      icon: '◷',
      title: 'Lihat Hasil Pembagian',
      description:
        'Tinjau grafik distribusi, pecahan bagian, persentase, nominal Rupiah, hingga laporan lengkap siap cetak atau unduh PDF.',
    },
  ]

  const cardEffect =
    'cursor-pointer rounded-2xl border border-[#DCE5DE] bg-white shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-2 hover:border-[#8EAD9A] hover:shadow-xl active:scale-[0.98]'

  // Lebar isi sama dengan header dan halaman lain (max-w-6xl)
  const wadah = 'mx-auto max-w-6xl'

  return (
    <main className="min-h-screen bg-[#F4F7F3] text-[#153D34]" style={{ fontFamily: FONT }}>
      {/* NAVBAR */}
      <nav className="bg-[#0B3028] text-white">
        <div className={`${wadah} flex h-16 items-center justify-between gap-3 px-5 sm:px-6`}>
          <Logo subtitle />

          <div className="hidden items-center gap-9 text-sm font-medium md:flex">
            {tautanMenu.map((t) => (
              <a key={t.href} href={t.href} className="transition hover:text-[#D8B96D]">{t.teks}</a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/biodata"
              onClick={mulaiBaru}
              className="whitespace-nowrap rounded-full bg-[#D8B96D] px-4 py-2 text-xs font-semibold text-[#173A30] transition hover:bg-[#E6CA83] sm:px-5"
            >
              Mulai Hitung
            </a>

            {/* Tombol menu: hanya tampil di layar kecil */}
            <button
              type="button"
              onClick={() => setMenuTerbuka((buka) => !buka)}
              aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuTerbuka}
              aria-controls="menu-mobile"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-xl transition hover:bg-[#214A3E] md:hidden"
            >
              {menuTerbuka ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuTerbuka && (
          <div id="menu-mobile" className="border-t border-[#214A3E] px-5 pb-3 pt-1 sm:px-6 md:hidden">
            {tautanMenu.map((t) => (
              <a
                key={t.href}
                href={t.href}
                onClick={() => setMenuTerbuka(false)}
                className="block border-b border-[#1A4338] py-3 text-sm font-medium last:border-b-0 hover:text-[#D8B96D]"
              >
                {t.teks}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="beranda" className="bg-[#0B3028] px-5 pb-12 pt-10 text-white sm:px-6 md:py-14">
        <div className={`${wadah} grid items-center gap-8 md:grid-cols-2 md:gap-10`}>
          {/* Teks hero */}
          <div>
            <div className="mb-5 inline-flex rounded-full border border-[#52766A] px-4 py-2 text-xs text-[#D7C58D]">
              ◉ Berlandaskan Al-Qur&apos;an &amp; Ilmu Faraid
            </div>


            <h2 className="max-w-xl text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
              Pembagian Warisan
              <br className="hidden sm:block" />{' '}
              Lebih Mudah,
              <br className="hidden sm:block" />{' '}
              Sesuai Syariat.
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-6 text-[#D0DDD6]">
              Pahami dan simulasikan pembagian harta waris berdasarkan ketentuan faraid secara
              mudah, transparan, dan terstruktur.
            </p>


            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="/biodata"
                onClick={mulaiBaru}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#D8B96D] px-6 text-sm font-semibold text-[#173A30] transition hover:bg-[#E6CA83]"
              >
                Mulai Perhitungan　➜
              </a>

              <a
                href="#tentang"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#6D8B7F] px-6 text-sm font-semibold text-white transition hover:bg-[#214A3E]"
              >
                Pelajari Faraid
              </a>
            </div>
          </div>

          {/* Gambar hero: visual geometri Islam */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="relative overflow-hidden rounded-2xl border-[5px] border-[#AABBB4] bg-[#244C40] p-3 shadow-2xl">
              <div className="relative h-72 overflow-hidden rounded-lg sm:h-80 md:h-[22rem]">
                <img
                  src={heroGeometri}
                  alt="Panel geometris Islam modern bernuansa zamrud dan emas"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute right-3 top-3 rounded-xl border border-[#A88F54] bg-[#173C32]/95 px-3 py-2 text-xs text-[#E5D6A7] shadow-lg">
                  <p className="font-semibold">✧ Perhitungan Terstruktur</p>
                  <p>Hijab, Ashabah &amp; Wasiat</p>
                </div>

                <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-[#779487] bg-[#174337]/95 p-3 shadow-xl">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-semibold">Simulasi Faraid</span>
                    <span className="rounded-full bg-[#D5B86D] px-2 py-1 text-[#173A30]">
                      QS. An-Nisa: 11–12
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xs text-[#C7D5CD]">Istri</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">1/8</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7D5CD]">Ibu</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">1/6</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7D5CD]">Anak</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">Ashabah</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TENTANG WARIS */}
      <section id="tentang" className="px-5 py-16 sm:px-6 md:py-20">
        <div className={`${wadah} grid items-center gap-10 md:grid-cols-2`}>
          <div>
            <h2 className="max-w-lg text-2xl font-bold leading-tight md:text-3xl">
              Mengapa Pembagian Waris
              <br className="hidden md:block" />{' '}
              Harus Sesuai Syariat Islam?
            </h2>

            <p className="mt-4 text-sm leading-6 text-[#64736B]">
              Dalam Islam, pembagian harta peninggalan bukan sekadar urusan administratif,
              melainkan ketetapan hukum ilahi yang telah dirinci langsung di dalam Al-Qur&apos;an.
            </p>

            <div className="mt-5 space-y-4 text-sm leading-6 text-[#52645A]">
              <p>
                <span className="font-semibold text-[#1D5544]">◉ Ketetapan Pasti:</span>{' '}
                Setiap ahli waris yang berhak memiliki bagian (furudhul muqaddarah) atau hak sisa
                (ashabah) yang jelas.
              </p>
              <p>
                <span className="font-semibold text-[#1D5544]">◉ Pemenuhan Hak:</span>{' '}
                Menunaikan hak ahli waris berarti menjaga amanah pewaris setelah melunasi biaya
                jenazah, utang, dan wasiat yang sah.
              </p>
              <p>
                <span className="font-semibold text-[#1D5544]">◉ Menjaga Silaturahmi:</span>{' '}
                Kejelasan porsi syariat mencegah kecemburuan, sengketa berkepanjangan, dan
                ketidakadilan di dalam keluarga.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#0B3028] p-4 shadow-lg sm:p-5 md:p-7">
            <div className="rounded-2xl border border-[#54766B] bg-[#19483E] p-4 sm:p-5 md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span className="rounded-full bg-[#D9BD78] px-3 py-1 text-xs font-semibold text-[#183B30]">
                  QS. An-Nisa [4]: 7
                </span>
                <span className="text-xs text-[#C9D5CD]">Landasan Utama Faraid</span>
              </div>

              <p className="text-center text-sm font-medium leading-7 text-[#F0E9D6] md:text-base">
                “Bagi laki-laki ada hak bagian dari harta peninggalan kedua orang tua dan
                kerabatnya, dan bagi perempuan ada hak bagian (pula) dari harta peninggalan kedua
                orang tua dan kerabatnya, baik sedikit atau banyak menurut bagian yang telah
                ditetapkan.”
              </p>

              <div className="my-5 border-t border-[#58796A]" />

              <p className="text-xs leading-5 text-[#C5D5CA]">
                Al-Qur&apos;an menegaskan bahwa baik laki-laki maupun perempuan memiliki hak waris
                yang dilindungi secara adil sesuai kedekatan hubungan keluarga.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NILAI UTAMA */}
      <section className="bg-[#EAF1EC] px-5 py-14 sm:px-6 md:py-16">
        <div className={wadah}>
          <h2 className="text-2xl font-bold">Nilai Utama Pembagian Waris Syariah</h2>
          <p className="mt-2 text-sm text-[#6D7B72]">
            Tiga prinsip utama mengapa perhitungan faraid menjadi fondasi keadilan harta keluarga Muslim.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {nilaiUtama.map((item) => (
              <div
                key={item.title}
                tabIndex={0}
                className={`${cardEffect} p-6 hover:bg-[#FCFFFC] focus:-translate-y-2 focus:shadow-xl focus:outline-none`}
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E4F0E8] text-xl text-[#28624C]">
                  {item.icon}
                </div>
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#68766E]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARA KERJA SIMULASI */}
      <section id="panduan" className="px-5 py-16 sm:px-6 md:py-20">
        <div className={wadah}>
          <div className="text-center">
            <h2 className="text-2xl font-bold">Cara Kerja Simulasi Faraid</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#718078]">
              Tiga langkah terstruktur untuk memperoleh rincian pembagian waris yang akurat dan
              mudah dipahami.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {langkahSimulasi.map((step) => (
              <div
                key={step.number}
                tabIndex={0}
                className={`${cardEffect} p-6 hover:bg-[#FCFFFC] focus:-translate-y-2 focus:shadow-xl focus:outline-none`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#176044] text-xs font-semibold text-white">
                    {step.number}
                  </span>
                  <span className="text-xl text-[#287354]">{step.icon}</span>
                </div>
                <h3 className="text-base font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#6C7971]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
       <section id="mulai" className="bg-[#0B3028] px-5 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#54766B] bg-[#19483E] px-5 py-9 sm:px-6 sm:py-10 text-center text-white shadow-lg md:px-12">
          <h2 className="text-xl font-bold md:text-2xl">Mulai Hitung Pembagian Harta Waris Anda.</h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#D0DDD6]">
            Siapkan estimasi data keluarga dan aset peninggalan untuk mendapatkan simulasi
            pembagian waris yang jelas dalam beberapa menit.
          </p>

          <a
            href="/biodata"
            onClick={mulaiBaru}
            className="mt-6 inline-flex h-11 items-center rounded-full bg-[#D8B96D] px-7 text-sm font-semibold text-[#173A30] transition hover:bg-[#E6CA83] active:scale-95"
          >
            Mulai Sekarang　➜
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B3028] px-5 pb-5 pt-10 text-white sm:px-6">
        <div className={`${wadah} grid gap-8 border-b border-[#36574A] pb-8 md:grid-cols-3`}>
          <div>
            <h2 className="text-lg font-bold tracking-wide text-[#D8BD78]">MIRAIDH</h2>
            <p className="mt-3 max-w-xs text-xs leading-5 text-[#C4D2C9]">
              Platform edukasi dan simulasi pembagian harta waris Islam (Ilmu Faraid) yang
              dirancang untuk membantu keluarga Muslim memahami hak waris secara transparan.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Navigasi</h3>
            <div className="flex flex-col gap-2 text-xs text-[#C4D2C9]">
              <a href="#beranda" className="transition hover:text-[#D8BD78]">Beranda</a>
              <a href="#tentang" className="transition hover:text-[#D8BD78]">Tentang Waris</a>
              <a href="#panduan" className="transition hover:text-[#D8BD78]">Panduan Faraid</a>
              <a href="#mulai" className="transition hover:text-[#D8BD78]">Mulai Menghitung</a>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Kontak &amp; Konsultasi</h3>
            <p className="text-xs text-[#C4D2C9]">konsultasi@faraid-platform.id</p>
            <p className="mt-2 text-xs text-[#C4D2C9]">Jakarta Selatan, Indonesia</p>
            <p className="mt-3 text-xs leading-5 text-[#C4D2C9]">
              Catatan: Hasil simulasi bersifat edukatif; kasus kompleks disarankan berkonsultasi
              dengan ulama atau ahli hukum syariah.
            </p>
          </div>
        </div>

        <p className={`${wadah} pt-4 text-xs text-[#AFC2B5]`}>
          © 2026 MIRAIDH - Platform Simulasi Waris Syariah. Seluruh hak cipta dilindungi.
        </p>
      </footer>
    </main>
  )
}

export default LandingPage
