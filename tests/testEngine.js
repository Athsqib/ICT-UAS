const { hitungWarisan } = require("../js/faraidhEngine.js");

// 1. Skenario Data Valid (Harta Bersih = 90 Juta)
const kasusValid = {
  harta: [{ id_harta: 1, nama_harta: "Tabungan", nominal: 100000000 }],
  kewajiban: [{ id_kewajiban: 1, jenis_kewajiban: "Hutang", nominal: 10000000 }],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "istri", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "anak_laki", jumlah: 1, keterangan: "" }
  ]
};

// 2. Skenario Data Error (Suami + Istri bersamaan -> harus ditolak validasi)
const kasusError = {
  harta: [{ id_harta: 1, nama_harta: "Rumah", nominal: 200000000 }],
  kewajiban: [],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "suami", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "istri", jumlah: 1, keterangan: "" }
  ]
};

console.log("=== HASIL TES 1 (VALID) ===");
console.log(JSON.stringify(hitungWarisan(kasusValid), null, 2));

console.log("\n=== HASIL TES 2 (ERROR VALIDASI) ===");
console.log(JSON.stringify(hitungWarisan(kasusError), null, 2));