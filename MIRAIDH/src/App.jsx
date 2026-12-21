import LandingPage from './pages/LandingPage'
import BiodataPengguna from './pages/BiodataPengguna'
import DataPewarisAhliWaris from './pages/DataPewarisAhliWaris'
import DataHarta from './pages/DataHarta'
import Pengurangan from './pages/Pengurangan'
import Konfirmasi from './pages/Konfirmasi'
import HasilPembagian from './pages/HasilPembagian'
import Laporan from './pages/Laporan'

import { SimulationProvider } from './context/SimulationContext'

function App() {
  const path = window.location.pathname

  return (
    <SimulationProvider>
      {path === '/biodata' ? (
        <BiodataPengguna />
      ) : path === '/ahli-waris' ? (
        <DataPewarisAhliWaris />
      ) : path === '/harta' ? (
        <DataHarta />
      ) : path === '/pengurangan' ? (
        <Pengurangan />
      ) : path === '/konfirmasi' ? (
        <Konfirmasi />
      ) : path === '/hasil' ? (
        <HasilPembagian />
      ) : path === '/laporan' ? (
        <Laporan />
      ) : (
        <LandingPage />
      )}
    </SimulationProvider>
  )
}

export default App
