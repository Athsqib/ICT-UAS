
function LandingPage() {
  const nilaiUtama = [
    {
      icon: "⚖",
      title: "Menjaga Hak Ahli Waris",
      description:
        "Memastikan setiap anggota keluarga yang berhak menerima porsi sesuai ketentuan syariat tanpa ada yang terabaikan.",
    },
    {
      icon: "♡",
      title: "Menjaga Harmoni Keluarga",
      description:
        "Rincian perhitungan yang transparan membantu keluarga bermusyawarah dengan tenang dan menghindari perselisihan.",
    },
    {
      icon: "☪",
      title: "Menjalankan Ketentuan Syariat",
      description:
        "Menunaikan perintah Allah SWT dalam pengelolaan harta peninggalan sehingga membawa keberkahan bagi keluarga.",
    },
  ];

  const langkahSimulasi = [
    {
      number: "01",
      icon: "✎",
      title: "Masukkan Data",
      description:
        "Isi data ahli waris yang masih hidup, total estimasi harta peninggalan, serta pengurangan seperti biaya jenazah, utang, dan wasiat.",
    },
    {
      number: "02",
      icon: "⌘",
      title: "Proses Perhitungan",
      description:
        "Sistem mengevaluasi ahli waris yang berhak, aturan penghalang (hijab), bagian tetap, serta sisa harta (ashabah) sesuai kaidah faraid.",
    },
    {
      number: "03",
      icon: "◷",
      title: "Lihat Hasil Pembagian",
      description:
        "Tinjau grafik distribusi, pecahan bagian, persentase, nominal Rupiah, hingga laporan lengkap siap cetak atau unduh PDF.",
    },
  ];

  const cardEffect =
    "cursor-pointer rounded-xl border border-[#DCE5DE] bg-white shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-2 hover:border-[#8EAD9A] hover:shadow-xl active:scale-[0.98]";

  return (
    <main className="min-h-screen bg-[#F4F7F3] font-sans text-[#153D34]">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between bg-[#0B3028] px-6 py-4 text-white md:px-16">
        <a href="#beranda" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBA65B] text-sm font-bold text-[#D7B86F]">
            M
          </div>

          <div>
            <h1 className="text-lg font-bold leading-none tracking-wide">
              MIRAIDH
            </h1>
            <p className="mt-1 text-[9px] tracking-wider text-[#C8D6CE]">
              ILMU WARIS SYARIAH
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-9 text-xs font-medium md:flex">
          <a href="#beranda" className="hover:text-[#D7B86F]">
            Beranda
          </a>
          <a href="#tentang" className="hover:text-[#D7B86F]">
            Tentang Waris
          </a>
          <a href="#panduan" className="hover:text-[#D7B86F]">
            Panduan
          </a>
        </div>

        <a
        href="/biodata"
        className="rounded-full bg-[#D8B96D] px-5 py-2 text-xs font-bold text-[#173A30] transition hover:bg-[#E8CF91]"
        >
        Mulai Hitung
        </a>
      </nav>

      {/* HERO SECTION */}
      <section
        id="beranda"
        className="bg-[#0B3028] px-6 pb-12 pt-10 text-white md:px-16 md:py-14"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">

          {/* HERO TEXT */}
          <div>
            <div className="mb-5 inline-flex rounded-full border border-[#52766A] px-4 py-2 text-[10px] text-[#D7C58D]">
              ◉ Berlandaskan Al-Qur'an & Ilmu Faraid
            </div>

            <h2 className="max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight md:text-5xl">
              Pembagian Warisan
              <br />
              Lebih Mudah,
              <br />
              Sesuai Syariat.
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-6 text-[#D0DDD6]">
              Pahami dan simulasikan pembagian harta waris berdasarkan
              ketentuan faraid secara mudah, transparan, dan terstruktur.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#mulai"
                className="rounded-lg bg-[#D8B96D] px-5 py-3 text-xs font-bold text-[#173A30] transition hover:bg-[#E8CF91]"
              >
                Mulai Perhitungan　➜
              </a>

              <a
                href="#tentang"
                className="rounded-lg border border-[#6D8B7F] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#214A3E]"
              >
                Pelajari Faraid
              </a>
            </div>
          </div>

          {/* HERO ILLUSTRATION */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="relative overflow-hidden rounded-2xl border-[5px] border-[#AABBB4] bg-[#244C40] p-3 shadow-2xl">
              <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-lg bg-[#163E34] md:h-64">

                <svg
                  viewBox="0 0 500 300"
                  className="absolute h-full w-full"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <defs>
                    <pattern
                      id="lattice"
                      width="100"
                      height="100"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M50 0 L100 50 L50 100 L0 50 Z M0 0 L100 100 M100 0 L0 100"
                        fill="none"
                        stroke="#B9A66F"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="13"
                        fill="none"
                        stroke="#D2C18B"
                        strokeWidth="1"
                      />
                    </pattern>

                    <linearGradient id="archBg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#315E50" />
                      <stop offset="100%" stopColor="#102E27" />
                    </linearGradient>
                  </defs>

                  <rect width="500" height="300" fill="url(#archBg)" />

                  <path
                    d="M65 300 V135 Q65 25 250 25 Q435 25 435 135 V300 Z"
                    fill="url(#lattice)"
                    stroke="#D0BB7C"
                    strokeWidth="5"
                  />

                  <path
                    d="M95 300 V140 Q95 55 250 55 Q405 55 405 140 V300"
                    fill="none"
                    stroke="#D0BB7C"
                    strokeWidth="3"
                  />

                  <path
                    d="M125 300 V150 Q125 85 250 85 Q375 85 375 150 V300"
                    fill="none"
                    stroke="#D0BB7C"
                    strokeWidth="2"
                  />

                  <rect
                    width="500"
                    height="300"
                    fill="url(#lattice)"
                    opacity="0.35"
                  />
                </svg>

                <div className="absolute right-3 top-3 rounded-xl border border-[#A88F54] bg-[#173C32]/95 px-3 py-2 text-[9px] text-[#E5D6A7] shadow-lg">
                  <p className="font-bold">
                    ✧ Perhitungan Terstruktur
                  </p>
                  <p>Hijab, Ashabah & Wasiat</p>
                </div>

                <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-[#779487] bg-[#174337]/95 p-3 shadow-xl">
                  <div className="mb-3 flex items-center justify-between text-[9px]">
                    <span className="font-semibold">
                      Simulasi Faraid
                    </span>
                    <span className="rounded-full bg-[#D5B86D] px-2 py-1 text-[#173A30]">
                      QS. An-Nisa: 11–12
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-[9px] text-[#C7D5CD]">Istri</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">
                        1/8
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#C7D5CD]">Ibu</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">
                        1/6
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#C7D5CD]">Anak</p>
                      <p className="mt-1 text-sm font-bold text-[#E2C879]">
                        Ashabah
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* TENTANG WARIS */}
      <section
        id="tentang"
        className="px-6 py-16 md:px-16 md:py-20"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">

          <div>
            <h2 className="max-w-lg text-2xl font-extrabold leading-tight md:text-3xl">
              Mengapa Pembagian Waris
              <br />
              Harus Sesuai Syariat Islam?
            </h2>

            <p className="mt-4 text-xs leading-6 text-[#64736B]">
              Dalam Islam, pembagian harta peninggalan bukan sekadar urusan
              administratif, melainkan ketetapan hukum ilahi yang telah
              dirinci langsung di dalam Al-Qur'an.
            </p>

            <div className="mt-5 space-y-4 text-xs leading-5 text-[#52645A]">
              <p>
                <span className="font-bold text-[#1D5544]">
                  ◉ Ketetapan Pasti:
                </span>{" "}
                Setiap ahli waris yang berhak memiliki bagian (furudhul
                muqaddarah) atau hak sisa (ashabah) yang jelas.
              </p>

              <p>
                <span className="font-bold text-[#1D5544]">
                  ◉ Pemenuhan Hak:
                </span>{" "}
                Menunaikan hak ahli waris berarti menjaga amanah pewaris
                setelah melunasi biaya jenazah, utang, dan wasiat yang sah.
              </p>

              <p>
                <span className="font-bold text-[#1D5544]">
                  ◉ Menjaga Silaturahmi:
                </span>{" "}
                Kejelasan porsi syariat mencegah kecemburuan, sengketa
                berkepanjangan, dan ketidakadilan di dalam keluarga.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#0D352B] p-5 shadow-lg md:p-7">
            <div className="rounded-2xl border border-[#658174] bg-[#174638] p-5 md:p-7">

              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#D9BD78] px-3 py-1 text-[9px] font-bold text-[#183B30]">
                  QS. An-Nisa [4]: 7
                </span>

                <span className="text-[9px] text-[#C9D5CD]">
                  Landasan Utama Faraid
                </span>
              </div>

              <p className="text-center text-sm font-medium leading-7 text-[#F0E9D6] md:text-base">
                “Bagi laki-laki ada hak bagian dari harta peninggalan
                kedua orang tua dan kerabatnya, dan bagi perempuan ada
                hak bagian (pula) dari harta peninggalan kedua orang tua
                dan kerabatnya, baik sedikit atau banyak menurut bagian
                yang telah ditetapkan.”
              </p>

              <div className="my-5 border-t border-[#58796A]" />

              <p className="text-[10px] leading-5 text-[#C5D5CA]">
                Al-Qur'an menegaskan bahwa baik laki-laki maupun
                perempuan memiliki hak waris yang dilindungi secara
                adil sesuai kedekatan hubungan keluarga.
              </p>

            </div>
          </div>

        </div>
      </section>

      {/* NILAI UTAMA */}
      <section className="bg-[#EAF1EC] px-6 py-14 md:px-16 md:py-16">
        <div className="mx-auto max-w-7xl">

          <h2 className="text-2xl font-extrabold">
            Nilai Utama Pembagian Waris Syariah
          </h2>

          <p className="mt-2 text-xs text-[#6D7B72]">
            Tiga prinsip utama mengapa perhitungan faraid menjadi
            fondasi keadilan harta keluarga Muslim.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {nilaiUtama.map((item) => (
              <div
                key={item.title}
                tabIndex={0}
                className={`${cardEffect} p-6 hover:bg-[#FCFFFC] focus:-translate-y-2 focus:shadow-xl focus:outline-none`}
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#E4F0E8] text-xl text-[#28624C] transition-transform duration-300 group-hover:scale-110">
                  {item.icon}
                </div>

                <h3 className="text-sm font-bold">
                  {item.title}
                </h3>

                <p className="mt-3 text-xs leading-5 text-[#68766E]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CARA KERJA SIMULASI */}
      <section
        id="panduan"
        className="px-6 py-16 md:px-16 md:py-20"
      >
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <h2 className="text-2xl font-extrabold">
              Cara Kerja Simulasi Faraid
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-xs text-[#718078]">
              Tiga langkah terstruktur untuk memperoleh rincian pembagian
              waris yang akurat dan mudah dipahami.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {langkahSimulasi.map((step) => (
              <div
                key={step.number}
                tabIndex={0}
                className={`${cardEffect} p-5 hover:bg-[#FCFFFC] focus:-translate-y-2 focus:shadow-xl focus:outline-none`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#176044] text-xs font-bold text-white">
                    {step.number}
                  </span>

                  <span className="text-xl text-[#287354]">
                    {step.icon}
                  </span>
                </div>

                <h3 className="text-sm font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 text-xs leading-5 text-[#6C7971]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section
        id="mulai"
        className="bg-[#0B3028] px-6 py-10 md:px-16"
      >
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#55786A] bg-[#194438] px-6 py-10 text-center text-white shadow-lg md:px-12">

          <h2 className="text-xl font-extrabold md:text-2xl">
            Mulai Hitung Pembagian Harta Waris Anda.
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-xs leading-5 text-[#D0DDD6]">
            Siapkan estimasi data keluarga dan aset peninggalan untuk
            mendapatkan simulasi pembagian waris yang jelas dalam
            beberapa menit.
          </p>

          <a
            href="/biodata"
            className="mt-5 inline-block rounded-full bg-[#D8B96D] px-6 py-2.5 text-xs font-bold text-[#173A30] transition hover:bg-[#E8CF91] active:scale-95"
            >
            Mulai Sekarang　➜
          </a>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B3028] px-6 pb-5 pt-10 text-white md:px-16">

        <div className="mx-auto grid max-w-7xl gap-8 border-b border-[#36574A] pb-8 md:grid-cols-3">

          <div>
            <h2 className="text-lg font-bold tracking-wide text-[#D8BD78]">
              MIRAIDH
            </h2>

            <p className="mt-3 max-w-xs text-[10px] leading-5 text-[#C4D2C9]">
              Platform edukasi dan simulasi pembagian harta waris Islam
              (Ilmu Faraid) yang dirancang untuk membantu keluarga Muslim
              memahami hak waris secara transparan.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold">
              Navigasi
            </h3>

            <div className="flex flex-col gap-2 text-[10px] text-[#C4D2C9]">
              <a href="#beranda" className="transition hover:text-[#D8BD78]">
                Beranda
              </a>
              <a href="#tentang" className="transition hover:text-[#D8BD78]">
                Tentang Waris
              </a>
              <a href="#panduan" className="transition hover:text-[#D8BD78]">
                Panduan Faraid
              </a>
              <a href="#mulai" className="transition hover:text-[#D8BD78]">
                Mulai Menghitung
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold">
              Kontak & Konsultasi
            </h3>

            <p className="text-[10px] text-[#C4D2C9]">
              konsultasi@faraid-platform.id
            </p>

            <p className="mt-2 text-[10px] text-[#C4D2C9]">
              Jakarta Selatan, Indonesia
            </p>

            <p className="mt-3 text-[10px] leading-5 text-[#C4D2C9]">
              Catatan: Hasil simulasi bersifat edukatif; kasus kompleks
              disarankan berkonsultasi dengan ulama atau ahli hukum syariah.
            </p>
          </div>

        </div>

        <p className="mx-auto max-w-7xl pt-4 text-[9px] text-[#AFC2B5]">
          © 2026 MIRAIDH - Platform Simulasi Waris Syariah. Seluruh hak cipta dilindungi.
        </p>

      </footer>

    </main>
  );
}

export default LandingPage;
