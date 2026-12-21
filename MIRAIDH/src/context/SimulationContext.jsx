import { createContext, useContext, useState, useEffect } from 'react'

const SimulationContext = createContext()

const STORAGE_KEY = 'miraidh_simulation'

const dataKosong = () => ({
  biodataPengguna: {},
  dataPerhitungan: {},
})

// Membaca data tersimpan; jika rusak atau tidak ada, mulai dari data kosong.
function bacaDataTersimpan() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)
    return savedData ? JSON.parse(savedData) : dataKosong()
  } catch {
    return dataKosong()
  }
}

export function SimulationProvider({ children }) {
  const [simulationData, setSimulationData] = useState(bacaDataTersimpan)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(simulationData))
    } catch {
      // Penyimpanan penuh atau diblokir: aplikasi tetap berjalan.
    }
  }, [simulationData])

  const updateBiodata = (data) => {
    setSimulationData((prev) => ({
      ...prev,
      biodataPengguna: {
        ...prev.biodataPengguna,
        ...data,
      },
    }))
  }

  const updateDataPerhitungan = (data) => {
    setSimulationData((prev) => ({
      ...prev,
      dataPerhitungan: {
        ...prev.dataPerhitungan,
        ...data,
      },
    }))
  }

  // Menghapus seluruh data simulasi (state dan localStorage).
  // removeItem dipanggil langsung agar tetap bersih walau halaman
  // langsung berpindah setelah fungsi ini dipanggil.
  const resetSimulation = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // abaikan
    }
    setSimulationData(dataKosong())
  }

  return (
    <SimulationContext.Provider
      value={{
        simulationData,
        updateBiodata,
        updateDataPerhitungan,
        resetSimulation,
      }}
    >
      {children}
    </SimulationContext.Provider>
  )
}

export function useSimulation() {
  return useContext(SimulationContext)
}
