import { useState } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import PopupGalat from '../components/PopupGalat'
import { PageShell, PageHeader, PageMain, StepProgress, PageTitle } from '../components/Layout'

function BiodataPengguna() {
  const { simulationData, updateBiodata } = useSimulation()

  const [nama, setNama] = useState(simulationData.biodataPengguna?.nama || '')
  const [email, setEmail] = useState(simulationData.biodataPengguna?.email || '')
  const [telepon, setTelepon] = useState(simulationData.biodataPengguna?.telepon || '')
  const [galatNama, setGalatNama] = useState('')
   const [popup, setPopup] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!nama.trim()) {
      setGalatNama('Nama lengkap wajib diisi.')
      setPopup('Nama lengkap wajib diisi sebelum melanjutkan.')
      return
    }

    updateBiodata({
      nama: nama.trim(),
      email: email.trim(),
      telepon: telepon.trim(),
    })

    window.location.href = '/ahli-waris'
  }

  return (
    <PageShell>
      <PageHeader backLabel="Beranda" backHref="/" step={1} />

      <PageMain narrow>
        <StepProgress aktif={1} />

        <PageTitle judul="Biodata Pengguna">
          Informasi ini hanya digunakan untuk mencantumkan nama pemohon pada lembar laporan
          simulasi waris. Kami menjaga privasi Anda dan tidak mengumpulkan data sensitif yang
          tidak diperlukan.
        </PageTitle>

        <form onSubmit={handleSubmit} className={`${ui.kartu} space-y-6 sm:p-7`} noValidate>
          {/* Nama */}
          <div>
            <label htmlFor="nama" className={ui.label}>
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => {
                setNama(e.target.value)
                setGalatNama('')
              }}
              placeholder="Masukkan nama lengkap"
              className={`${ui.input} mt-2`}
            />
            {galatNama ? (
              <p className={ui.galat}>{galatNama}</p>
            ) : (
              <p className={ui.bantuan}>Akan ditampilkan sebagai penyusun simulasi pada laporan akhir.</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className={ui.label}>
              Email (Opsional)
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan alamat email"
              className={`${ui.input} mt-2`}
            />
            <p className={ui.bantuan}>Opsional — jika Anda ingin mencantumkan kontak pada dokumen laporan.</p>
          </div>

          {/* Telepon */}
          <div>
            <label htmlFor="telepon" className={ui.label}>
              Nomor Telepon (Opsional)
            </label>
            <input
              id="telepon"
              type="tel"
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
              placeholder="Masukkan nomor telepon"
              className={`${ui.input} mt-2`}
            />
            <p className={ui.bantuan}>Tidak digunakan untuk tujuan pemasaran atau pihak ketiga.</p>
          </div>

          {/* Privasi */}
          <div className="flex items-center gap-3 rounded-xl border border-[#D6E7DD] bg-[#EFF7F1] px-4 py-3">
            <span className="shrink-0 text-base text-[#176B55]">♙</span>
            <p className="text-xs leading-5 text-[#557565]">
              Seluruh data simulasi diproses secara privat untuk perhitungan faraidh keluarga Anda.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#EDF0ED] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <a href="/" className={ui.tombolSekunder}>
              ← Kembali
            </a>
            <button type="submit" className={ui.tombolUtama}>
              Simpan &amp; Lanjutkan →
            </button>
          </div>
        </form>
      </PageMain>
      <PopupGalat pesan={popup} onTutup={() => setPopup('')} />
    </PageShell>
  )
}

export default BiodataPengguna
