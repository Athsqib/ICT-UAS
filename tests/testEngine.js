const { hitungWarisan } = require("../js/faraidhEngine.js");

// 1. Skenario Data Valid + Hijab (Harta Bersih = 240 Juta)
// Istri 1/8 (30jt), Ayah 1/6 (40jt), Anak Laki-laki sisa (170jt)
// Kakek terhalang Ayah, Saudara Kandung terhalang Anak Laki-laki
const kasusValidHijab = {
  harta: [{ id_harta: 1, nama_harta: "Rumah", nominal: 240000000 }],
  kewajiban: [],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "istri", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "ayah", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 3, jenis_relasi: "kakek", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 4, jenis_relasi: "anak_laki", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 5, jenis_relasi: "saudara_kandung_laki", jumlah: 1, keterangan: "" }
  ]
};

// 2. Skenario Data Error (Harta habis untuk utang, tapi ada wasiat)
const kasusErrorWasiat = {
  harta: [{ id_harta: 1, nama_harta: "Tabungan", nominal: 10000000 }],
  kewajiban: [
    { id_kewajiban: 1, jenis_kewajiban: "Hutang", nominal: 10000000 },
    { id_kewajiban: 2, jenis_kewajiban: "Wasiat", nominal: 1000000 }
  ],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "istri", jumlah: 1, keterangan: "" }
  ]
};

// 3. Skenario Umariyatain / Garrawain (Harta Bersih = 60 Juta)
// Suami 1/2 (30jt), Ibu 1/3 sisa (10jt), Ayah 2/3 sisa (20jt)
const kasusUmariyatain = {
  harta: [{ id_harta: 1, nama_harta: "Uang Tunai", nominal: 60000000 }],
  kewajiban: [],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "suami", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "ibu", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 3, jenis_relasi: "ayah", jumlah: 1, keterangan: "" }
  ]
};

// 4. Skenario 'Aul (Harta Bersih = 80 Juta)
// Suami (1/2) + 2 Saudara Kandung Pr (2/3) + Ibu (1/6) -> di-'aul-kan dari 6 ke 8
const kasusAul = {
  harta: [{ id_harta: 1, nama_harta: "Tanah", nominal: 80000000 }],
  kewajiban: [],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "suami", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "saudara_kandung_perempuan", jumlah: 2, keterangan: "" },
    { id_ahli_waris: 3, jenis_relasi: "ibu", jumlah: 1, keterangan: "" }
  ]
};

// 5. Skenario Radd (Harta Bersih = 320 Juta)
// Istri tetap 1/8 (40jt), sisa 280jt dibagi proporsional ke Ibu (70jt) & Anak Pr (210jt)
const kasusRadd = {
  harta: [{ id_harta: 1, nama_harta: "Deposito", nominal: 320000000 }],
  kewajiban: [],
  ahli_waris: [
    { id_ahli_waris: 1, jenis_relasi: "istri", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 2, jenis_relasi: "ibu", jumlah: 1, keterangan: "" },
    { id_ahli_waris: 3, jenis_relasi: "anak_perempuan", jumlah: 1, keterangan: "" }
  ]
};

console.log("=== HASIL TES 1 (VALID + HIJAB) ===");
console.log(JSON.stringify(hitungWarisan(kasusValidHijab), null, 2));

console.log("\n=== HASIL TES 2 (ERROR VALIDASI WASIAT) ===");
console.log(JSON.stringify(hitungWarisan(kasusErrorWasiat), null, 2));

console.log("\n=== HASIL TES 3 (UMARIYATAIN) ===");
console.log(JSON.stringify(hitungWarisan(kasusUmariyatain), null, 2));

console.log("\n=== HASIL TES 4 ('AUL) ===");
console.log(JSON.stringify(hitungWarisan(kasusAul), null, 2));

console.log("\n=== HASIL TES 5 (RADD) ===");
console.log(JSON.stringify(hitungWarisan(kasusRadd), null, 2));