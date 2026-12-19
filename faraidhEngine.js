"use strict";

/**
 * MIRAIDH — Mesin perhitungan warisan (CommonJS / Node.js).
 * Acuan: SKPL MIRAIDH dan Panduan Praktis Pembagian Waris, Kemenag RI (2013).
 *
 * Cakupan UI/UX v2: 23 dari 25 pilihan ahli waris pada UI, termasuk
 * saudara seibu menurut jenis kelamin, keponakan laki-laki (dari saudara
 * laki-laki sekandung/seayah), paman dari pihak ayah, dan anak laki-laki
 * paman dari pihak ayah. Mu'tiq dan Mu'tiqah (wala') dikenali tetapi tidak
 * dihitung oleh aplikasi simulasi kontemporer.
 * Pilihan didasarkan pada model faraidh klasik dalam buku acuan, bukan
 * implementasi seluruh ketentuan KHI (misalnya ahli waris pengganti).
 * Harta harus merupakan milik pewaris yang siap dihitung (bukan seluruh
 * harta bersama); ahli waris diasumsikan memenuhi syarat kewarisan.
 * Wasiat standar diasumsikan sah, untuk bukan ahli waris, maksimal 1/3.
 * Kakek bersama saudara kandung/seayah, kasus wasiat khusus, dan nasab
 * di luar cakupan harus dirujuk ke ahli; jangan memaksakan hasil.
 *
 * Panggil hitungWarisan(input, options?) atau validasiInput(input).
 * getDaftarRelasi() mengembalikan daftar 25 pilihan UI dan batas jumlahnya.
 * Data biodata pengguna disimpan oleh frontend secara terpisah; opsional
 * input.pewaris.jenis_kelamin untuk validasi pasangan.
 * Hasil memuat pecahan kelompok/per orang, persentase, jenis bagian,
 * referensi aturan, dan ringkasan distribusi untuk kartu, grafik, dan PDF.
 * Tidak membutuhkan paket npm pihak ketiga.
 */

const LABEL = Object.freeze({
  suami: "Suami",
  istri: "Istri",
  ayah: "Ayah",
  ibu: "Ibu",
  kakek: "Kakek",
  nenek: "Nenek",
  nenek_dari_ayah: "Nenek dari Ayah",
  nenek_dari_ibu: "Nenek dari Ibu",
  anak_laki: "Anak Laki-laki",
  anak_perempuan: "Anak Perempuan",
  cucu_laki: "Cucu Laki-laki",
  cucu_perempuan: "Cucu Perempuan",
  saudara_kandung_laki: "Saudara Kandung Laki-laki",
  saudara_kandung_perempuan: "Saudara Kandung Perempuan",
  saudara_seayah_laki: "Saudara Seayah Laki-laki",
  saudara_seayah_perempuan: "Saudara Seayah Perempuan",
  saudara_seibu: "Saudara Seibu", // kompatibilitas input lama
  saudara_seibu_laki: "Saudara Seibu Laki-laki",
  saudara_seibu_perempuan: "Saudara Seibu Perempuan",
  anak_saudara_kandung_laki: "Anak Laki-laki dari Saudara Laki-laki Sekandung",
  anak_saudara_seayah_laki: "Anak Laki-laki dari Saudara Laki-laki Seayah",
  paman_kandung: "Paman Sekandung dari Pihak Ayah",
  paman_seayah: "Paman Seayah dari Pihak Ayah",
  anak_paman_kandung_laki: "Anak Laki-laki Paman Sekandung dari Pihak Ayah",
  anak_paman_seayah_laki: "Anak Laki-laki Paman Seayah dari Pihak Ayah",
  mutiq: "Mu'tiq",
  mutiqah: "Mu'tiqah"
});

const KEYS = Object.keys(LABEL);
const SPOUSE = ["suami", "istri"];
const MATERNAL_SIBLINGS = [
  "saudara_seibu", "saudara_seibu_laki", "saudara_seibu_perempuan"
];
const SISTERS_BROTHERS = [
  "saudara_kandung_laki", "saudara_kandung_perempuan",
  "saudara_seayah_laki", "saudara_seayah_perempuan", ...MATERNAL_SIBLINGS
];
// Ashabah bi an-nafsi dari jalur saudara dan paman, urutan kuat ke lemah
// menurut golongan, derajat, dan kekuatan nasab (Kemenag, hlm. 47–49).
const COLLATERALS = [
  "anak_saudara_kandung_laki", "anak_saudara_seayah_laki",
  "paman_kandung", "paman_seayah",
  "anak_paman_kandung_laki", "anak_paman_seayah_laki"
];
const HISTORICAL = ["mutiq", "mutiqah"];
const LEGACY_KEYS = ["nenek", "saudara_seibu"];
const MAX_ONE = [
  "suami", "ayah", "ibu", "kakek", "nenek_dari_ayah", "nenek_dari_ibu"
];
const SIDE_SIBLINGS = [
  "saudara_seayah_laki", "saudara_seayah_perempuan"
];
const FULL_AND_SIDE = [
  "saudara_kandung_laki", "saudara_kandung_perempuan", ...SIDE_SIBLINGS
];
const GRANDMOTHERS = ["nenek", "nenek_dari_ayah", "nenek_dari_ibu"];
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const DISCLAIMER = "Simulasi edukatif berdasarkan data dan cakupan faraidh klasik yang diimplementasikan MIRAIDH; bukan penetapan hukum waris ataupun kalkulator seluruh ketentuan KHI. Verifikasi dengan ahli faraidh atau pihak berwenang sebelum pembagian nyata.";

// Kontrak katalog untuk UI/UX: tidak memasukkan dua kode kompatibilitas lama.
function getDaftarRelasi() {
  return KEYS.filter(key => !LEGACY_KEYS.includes(key)).map(key => ({
    jenis_relasi: key,
    label: LABEL[key],
    didukung: !HISTORICAL.includes(key),
    maksimal: MAX_ONE.includes(key) ? 1 : key === "istri" ? 4 : null,
    khusus_pewaris: key === "suami" ? "perempuan" : key === "istri" ? "laki-laki" : null,
    keterangan: HISTORICAL.includes(key)
      ? "Kategori historis wala'; tidak didukung dalam simulasi kontemporer."
      : "Kombinasi dengan ahli waris lain tetap dapat memiliki batasan kasus."
  }));
}

const JENIS_KEWAJIBAN = Object.freeze({
  "jenazah": "jenazah",
  "biaya jenazah": "jenazah",
  "biaya pengurusan jenazah": "jenazah",
  "pengurusan jenazah": "jenazah",
  "biaya pemakaman": "jenazah",
  "biaya pemakaman & jenazah": "jenazah",
  "biaya perawatan jenazah": "jenazah",
  "biaya penguburan": "jenazah",
  "tajhiz": "jenazah",
  "utang": "utang",
  "hutang": "utang",
  "pelunasan utang": "utang",
  "pelunasan hutang": "utang",
  "utang pewaris": "utang",
  "hutang pewaris": "utang",
  "utang yang belum terlunasi": "utang",
  "wasiat": "wasiat",
  "wasiat sah pewaris": "wasiat"
});

const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const record = value => value !== null && typeof value === "object" &&
  !Array.isArray(value);
const keyText = value => typeof value === "string"
  ? value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ")
  : "";
const invalid = pesan => ({ isValid: false, pesan });
const nonnegativeInteger = (value) => {
  // Jangan menerima null, Boolean, string kosong, NaN, Infinity,
  // notasi ilmiah atau angka pecahan dalam string.
  if (typeof value === "string" && !/^\d+$/.test(value.trim())) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
};

function normalizeInput(input) {
  if (!record(input)) return invalid("Input harus berupa objek.");
  if (!Array.isArray(input.harta) || input.harta.length === 0) {
    return invalid("Data harta peninggalan wajib berupa array dan tidak boleh kosong.");
  }
  const kewajiban = input.kewajiban ?? [];
  if (!Array.isArray(kewajiban)) return invalid("Data kewajiban harus berupa array.");
  if (!Array.isArray(input.ahli_waris) || input.ahli_waris.length === 0) {
    return invalid("Minimal harus ada satu ahli waris.");
  }

  // Kebijakan MVP: rupiah utuh, jumlah maupun total tidak melebihi safe integer.
  let totalHarta = 0n;
  let biayaJenazah = 0n;
  let utang = 0n;
  let wasiat = 0n;
  for (const h of input.harta) {
    if (!record(h)) return invalid("Setiap data harta harus berupa objek.");
    const nominal = nonnegativeInteger(h.nominal);
    if (nominal === null || nominal === 0) {
      return invalid('Nominal harta "' + (typeof h.nama_harta === "string" ? h.nama_harta : "Harta") + '" harus bilangan bulat rupiah lebih dari 0.');
    }
    totalHarta += BigInt(nominal);
    if (totalHarta > MAX_SAFE) return invalid("Total harta melebihi batas angka aman JavaScript.");
  }
  for (const k of kewajiban) {
    if (!record(k)) return invalid("Setiap data kewajiban harus berupa objek.");
    const nominal = nonnegativeInteger(k.nominal);
    if (nominal === null) return invalid("Nominal kewajiban harus bilangan bulat rupiah nonnegatif.");
    const jenis = keyText(k.jenis_kewajiban);
    if (!own(JENIS_KEWAJIBAN, jenis)) {
      return invalid("Jenis kewajiban tidak dikenali. Gunakan biaya jenazah, utang/hutang, atau wasiat.");
    }
    const kategori = JENIS_KEWAJIBAN[jenis];
    if (kategori === "jenazah") biayaJenazah += BigInt(nominal);
    if (kategori === "utang") utang += BigInt(nominal);
    if (kategori === "wasiat") {
      if (nominal > 0 && (k.penerima_ahli_waris === true || k.persetujuan_khusus === true)) {
        return invalid("Wasiat kepada ahli waris atau berdasarkan persetujuan khusus berada di luar cakupan kalkulator.");
      }
      if (own(k, "penerima_ahli_waris") && typeof k.penerima_ahli_waris !== "boolean") {
        return invalid("penerima_ahli_waris harus true atau false.");
      }
      if (own(k, "persetujuan_khusus") && typeof k.persetujuan_khusus !== "boolean") {
        return invalid("persetujuan_khusus harus true atau false.");
      }
      wasiat += BigInt(nominal);
    }
    if (biayaJenazah + utang + wasiat > MAX_SAFE) {
      return invalid("Total kewajiban melebihi batas angka aman JavaScript.");
    }
  }

  const setelahUtang = totalHarta - biayaJenazah - utang;
  if (wasiat > 0n && setelahUtang <= 0n) {
    return invalid("Wasiat tidak dapat ditunaikan karena harta habis untuk biaya jenazah dan utang.");
  }
  // Bandingkan bilangan bulat tanpa pembulatan atau floating point.
  if (setelahUtang > 0n && wasiat * 3n > setelahUtang) {
    return invalid("Nominal wasiat melebihi 1/3 dari harta setelah biaya jenazah dan utang. Kasus persetujuan khusus tidak didukung.");
  }

  const aw = Object.fromEntries(KEYS.map(key => [key, 0]));
  let totalOrang = 0n;
  for (const item of input.ahli_waris) {
    if (!record(item)) return invalid("Setiap data ahli waris harus berupa objek.");
    if (typeof item.jenis_relasi !== "string" || !own(aw, item.jenis_relasi)) {
      return invalid("Jenis hubungan ahli waris tidak didukung: " +
        (typeof item.jenis_relasi === "string" ? item.jenis_relasi : "(bukan teks)") + ".");
    }
    const jumlah = nonnegativeInteger(item.jumlah);
    if (jumlah === null) return invalid("Jumlah ahli waris harus bilangan bulat nonnegatif.");
    totalOrang += BigInt(jumlah);
    if (totalOrang > MAX_SAFE) return invalid("Jumlah ahli waris melebihi batas angka aman.");
    aw[item.jenis_relasi] += jumlah;
  }

  if (totalOrang === 0n) return invalid("Jumlah ahli waris minimal satu orang.");
  if (aw.suami > 0 && aw.istri > 0) {
    return invalid("Pewaris tidak dapat memiliki suami dan istri sekaligus.");
  }
  // Input gender bersifat opsional agar pemanggil lama tetap kompatibel.
  if (input.pewaris != null && !record(input.pewaris)) {
    return invalid("Informasi pewaris harus berupa objek.");
  }
  if (input.pewaris != null && own(input.pewaris, "jenis_kelamin")) {
    const gender = keyText(input.pewaris.jenis_kelamin);
    if (!["laki laki", "perempuan"].includes(gender)) {
      return invalid('Jenis kelamin pewaris harus "laki-laki" atau "perempuan".');
    }
    if (gender === "laki laki" && aw.suami > 0) {
      return invalid("Suami tidak dapat dipilih jika pewaris laki-laki.");
    }
    if (gender === "perempuan" && aw.istri > 0) {
      return invalid("Istri tidak dapat dipilih jika pewaris perempuan.");
    }
  }
  if (aw.saudara_seibu > 0 &&
      (aw.saudara_seibu_laki > 0 || aw.saudara_seibu_perempuan > 0)) {
    return invalid('Gunakan saudara_seibu lama atau dua jenis seibu terperinci, jangan keduanya.');
  }
  for (const key of MAX_ONE) {
    if (aw[key] > 1) return invalid(LABEL[key] + " maksimal satu orang dalam cakupan ini.");
  }
  if (aw.istri > 4) return invalid("Jumlah istri maksimal empat orang.");
  if (aw.nenek > 2) return invalid("Jumlah nenek satu tingkat maksimal dua orang.");
  if (aw.nenek > 0 && (aw.nenek_dari_ayah > 0 || aw.nenek_dari_ibu > 0)) {
    return invalid('Gunakan "nenek" lama atau jenis nenek terperinci, jangan keduanya.');
  }

  const totalKewajiban = biayaJenazah + utang + wasiat;
  const hartaBersih = totalHarta - totalKewajiban;
  return {
    isValid: true, pesan: "Valid",
    aw, hartaBersih,
    jumlahAhliWaris: Number(totalOrang),
    ringkasan: {
      total_harta: Number(totalHarta),
      total_kewajiban: Number(totalKewajiban),
      harta_bersih: Number(hartaBersih),
      biaya_jenazah: Number(biayaJenazah),
      utang: Number(utang),
      wasiat: Number(wasiat),
      harta_setelah_jenazah_dan_utang: Number(setelahUtang),
      batas_wasiat: Number(setelahUtang > 0n ? setelahUtang / 3n : 0n)
    }
  };
}

function validasiInput(input) {
  const v = normalizeInput(input);
  return { isValid: v.isValid, pesan: v.pesan };
}

// ====================== ARITMETIKA PECAHAN EKSAK ======================
function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}

function frac(a, b = 1n) {
  a = BigInt(a); b = BigInt(b);
  if (b === 0n) throw new RangeError("Penyebut pecahan nol.");
  if (b < 0n) { a = -a; b = -b; }
  const d = gcd(a, b);
  return { n: a / d, d: b / d };
}
const ZERO = frac(0);
const ONE = frac(1);
const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
const div = (a, b) => frac(a.n * b.d, a.d * b.n);
const cmp = (a, b) => {
  const dif = a.n * b.d - b.n * a.d;
  return dif === 0n ? 0 : dif > 0n ? 1 : -1;
};
const fractionText = f => f.n.toString() + "/" + f.d.toString();
const sumFractions = rows => rows.reduce((s, row) => add(s, row.share), ZERO);
const percent = f => Number(f.n) / Number(f.d) * 100;

// Referensi dasar untuk tampilan Kaidah & Dalil, tanpa mengklaim suatu
// ayat sebagai dalil langsung untuk seluruh kasus turunan.
function referensiAturan(row, kasus) {
  const refs = [];
  const book = page => "Panduan Praktis Pembagian Waris, Kemenag RI (2013), hlm. " + page;
  if (row.status === "MAHJUB") return [book("51–53")];
  if (row.status === "TIDAK_ADA_SISA") return [book("46–48")];
  if (row.jenis === "MUSYTARAKAH") return [book("60, 124")];
  if (SPOUSE.includes(row.key) || MATERNAL_SIBLINGS.includes(row.key)) {
    refs.push("QS. An-Nisa [4]: 12");
  } else if (["ayah", "ibu", "anak_laki", "anak_perempuan"].includes(row.key)) {
    refs.push("QS. An-Nisa [4]: 11");
  } else if (FULL_AND_SIDE.includes(row.key) && row.jenis !== "ASHABAH_MAAL_GHAIR") {
    refs.push("QS. An-Nisa [4]: 176");
  }
  if (row.jenis.startsWith("ASHABAH") || row.jenis === "FURUDH_DAN_ASHABAH") {
    refs.push(book("46–51"));
  } else if (refs.length === 0) {
    refs.push(book("39–45"));
  }
  if (kasus === "AUL" || row.jenis === "FURUDH_DAN_RADD") refs.push(book("58–59"));
  if (kasus === "UMARIYATAIN") refs.push(book("61"));
  if (kasus === "MUSYTARAKAH") refs.push(book("60, 124"));
  return [...new Set(refs)];
}

// ====================== PEMBULATAN APPORTIONMENT ======================
// Masing-masing orang memperoleh floor(quota ideal) atau ceil(quota ideal).
// Rupiah tersisa diberikan ke pecahan terbesar, seri ditentukan urutan KEY.
// Kelompok banyak orang tidak perlu dipecah ke jutaan array individual.
function allocateRupiah(rows, estate) {
  if (rows.some(row => row.share.n < 0n) || cmp(sumFractions(rows), ONE) !== 0) {
    throw new Error("Invariant gagal: total bagian harus tepat 1 dan nonnegatif.");
  }
  const quota = rows.map((row, order) => {
    const n = BigInt(row.count);
    const numerator = estate * row.share.n;
    const denominator = row.share.d * n;
    const base = numerator / denominator;
    return {
      row, order, n, base,
      remainder: frac(numerator % denominator, denominator),
      extra: 0n
    };
  });
  let left = estate - quota.reduce((sum, q) => sum + q.base * q.n, 0n);
  const priority = [...quota].sort((a, b) =>
    cmp(b.remainder, a.remainder) || a.order - b.order);
  for (const q of priority) {
    if (left === 0n) break;
    if (q.remainder.n === 0n) continue;
    q.extra = left < q.n ? left : q.n;
    left -= q.extra;
  }
  if (left !== 0n) throw new Error("Invariant gagal: pembulatan tidak menghabiskan alokasi.");

  return quota.map(q => {
    const total = q.base * q.n + q.extra;
    const minimum = q.extra === q.n ? q.base + 1n : q.base;
    const maximum = q.extra > 0n ? q.base + 1n : q.base;
    // Pertahankan tipe number dari kontrak lama. Jika tidak seragam, nilai
    // ini adalah rata-rata yang dibulatkan; rincian di bawah adalah eksak.
    const rata = (2n * total + q.n) / (2n * q.n);
    const rincian = [];
    if (q.n - q.extra > 0n) {
      rincian.push({ jumlah_orang: Number(q.n - q.extra), nominal: Number(q.base) });
    }
    if (q.extra > 0n) {
      rincian.push({ jumlah_orang: Number(q.extra), nominal: Number(q.base + 1n) });
    }
    return {
      row: q.row,
      nominal_total: Number(total),
      nominal_per_orang: Number(rata),
      nominal_per_orang_min: Number(minimum),
      nominal_per_orang_max: Number(maximum),
      nominal_per_orang_adalah_rata_rata: minimum !== maximum,
      rincian_nominal_per_orang: rincian
    };
  });
}

function emptyResult(status, pesan, ringkasan = null, kasus = null, sisa = 0) {
  return {
    status, kasus, pesan, ringkasan_harta: ringkasan,
    hasil_pembagian: [], sisa_tidak_terbagi: sisa,
    ringkasan_pembagian: null,
    disclaimer: DISCLAIMER
  };
}

function hitungWarisan(input, options = {}) {
  const v = normalizeInput(input);
  if (!v.isValid) return emptyResult("VALIDATION_ERROR", v.pesan);

  if (!record(options)) return emptyResult("VALIDATION_ERROR", "Opsi backend tidak valid.");
  // Opsi hanya boleh dipilih oleh pengelola backend berdasarkan acuan yang
  // telah disepakati, jangan langsung meneruskan opsi dari request publik.
  const kebijakanSisa = options.kebijakanSisaPasangan ?? "belum_ditetapkan";
  if (!["belum_ditetapkan", "baitul_mal", "radd_ke_pasangan"].includes(kebijakanSisa)) {
    return emptyResult("VALIDATION_ERROR", "Kebijakan sisa pasangan tidak valid.");
  }

  const estate = v.hartaBersih;
  const ringkasan = v.ringkasan;
  if (estate <= 0n) {
    return emptyResult("VALIDATION_ERROR",
      "Tidak ada harta yang dapat dibagikan setelah kewajiban pewaris.",
      ringkasan, "HARTA_HABIS");
  }
  const unsupported = pesan => emptyResult(
    "UNSUPPORTED_CASE", pesan, ringkasan, "DI_LUAR_CAKUPAN", Number(estate));

  // ====================== 1. REKAP DAN HIJAB ======================
  const raw = v.aw;
  const aw = { ...raw };
  const allRows = new Map();
  if (HISTORICAL.some(key => raw[key] > 0)) {
    return unsupported("Mu'tiq dan Mu'tiqah merupakan kategori historis wala' yang tidak dihitung dalam simulasi MIRAIDH.");
  }
  const makeRow = (key, share, bagian, keterangan, status = "PENERIMA", jenis = "FURUDH") => ({
    key, count: raw[key], share, bagian, keterangan, status, jenis
  });
  const block = (key, reason) => {
    if (aw[key] > 0) {
      allRows.set(key, makeRow(key, ZERO, "Mahjub (Terhalang)",
        reason, "MAHJUB", "MAHJUB"));
      aw[key] = 0;
    }
  };
  const blockMany = (keys, reason) => keys.forEach(key => block(key, reason));

  // Hitung jumlah saudara SEBELUM hijab: saudara yang mahjub tetap dapat
  // memengaruhi fardh ibu (Kemenag, hlm. 39–40).
  const totalSaudaraAwal = SISTERS_BROTHERS.reduce((n, key) => n + raw[key], 0);
  if (aw.ayah > 0) {
    block("kakek", "Terhalang oleh ayah.");
    blockMany([...SISTERS_BROTHERS, ...COLLATERALS], "Terhalang oleh ayah.");
    block("nenek_dari_ayah", "Terhalang oleh ayah.");
  }
  if (aw.ibu > 0) blockMany(GRANDMOTHERS, "Terhalang oleh ibu.");
  // Format nenek lama tetap diterima bila jalur nenek tidak memengaruhi hasil.
  if (aw.nenek > 0 && aw.ayah > 0) {
    return unsupported('Ayah ada bersama nenek yang jalurnya belum diketahui. Ganti "nenek" dengan "nenek_dari_ayah" atau "nenek_dari_ibu".');
  }

  if (aw.anak_laki > 0) {
    blockMany(["cucu_laki", "cucu_perempuan"], "Terhalang oleh anak laki-laki.");
  }
  if (aw.anak_perempuan >= 2 && aw.cucu_laki === 0) {
    block("cucu_perempuan", "Terhalang oleh dua atau lebih anak perempuan tanpa cucu laki-laki yang menjadikannya ashabah.");
  }

  // Status keturunan yang masih memenuhi syarat setelah hijab keturunan.
  const hasMaleDescendant = aw.anak_laki > 0 || aw.cucu_laki > 0;
  const hasFemaleDescendant = aw.anak_perempuan > 0 || aw.cucu_perempuan > 0;
  const hasDescendant = hasMaleDescendant || hasFemaleDescendant;
  if (hasMaleDescendant) {
    blockMany([...SISTERS_BROTHERS, ...COLLATERALS], "Terhalang oleh keturunan laki-laki.");
  }
  if (hasDescendant || aw.kakek > 0) {
    blockMany(MATERNAL_SIBLINGS, hasDescendant
      ? "Terhalang oleh keturunan pewaris." : "Terhalang oleh kakek dari ayah.");
  }
  if (aw.kakek > 0) {
    blockMany(COLLATERALS, "Terhalang oleh kakek dari ayah.");
  }

  // Kakek dengan saudara kandung/seayah: aturan berbeda antar pendapat.
  // Tolak sebelum menerapkan hijab sesama saudara agar kasus khusus tidak
  // keliru dibaca sebagai kasus kakek sendirian.
  if (aw.kakek > 0 && FULL_AND_SIDE.some(key => aw[key] > 0)) {
    return unsupported("Kakek dari ayah bersama saudara kandung/seayah memerlukan penghitungan khusus (termasuk kemungkinan Akdariyah). Konsultasikan kepada ahli faraidh.");
  }
  if (aw.saudara_kandung_laki > 0) {
    blockMany(SIDE_SIBLINGS, "Terhalang oleh saudara kandung laki-laki.");
  } else if (aw.saudara_kandung_perempuan > 0 && hasFemaleDescendant) {
    blockMany(SIDE_SIBLINGS, "Terhalang oleh saudara kandung perempuan yang menjadi ashabah ma'al ghair.");
  } else if (aw.saudara_kandung_perempuan >= 2 && aw.saudara_seayah_laki === 0) {
    block("saudara_seayah_perempuan", "Terhalang oleh dua atau lebih saudara kandung perempuan tanpa saudara seayah laki-laki.");
  }

  // Saudara perempuan yang menjadi ashabah bersama keturunan perempuan
  // mengikuti prioritas nasab; saudari yang hanya memperoleh bagian tetap
  // tidak menghalangi keponakan/paman yang berhak mengambil sisa.
  const strongerSibling = aw.saudara_kandung_laki > 0 ? "saudara_kandung_laki"
    : aw.saudara_kandung_perempuan > 0 && hasFemaleDescendant
      ? "saudara_kandung_perempuan"
      : aw.saudara_seayah_laki > 0 ? "saudara_seayah_laki"
      : aw.saudara_seayah_perempuan > 0 && hasFemaleDescendant
        ? "saudara_seayah_perempuan" : null;
  if (strongerSibling) {
    blockMany(COLLATERALS, "Terhalang oleh " + LABEL[strongerSibling] + " yang menjadi ashabah.");
  } else {
    const prior = COLLATERALS.findIndex(key => aw[key] > 0);
    if (prior >= 0) blockMany(COLLATERALS.slice(prior + 1),
      "Terhalang oleh " + LABEL[COLLATERALS[prior]] + " dengan prioritas ashabah lebih tinggi.");
  }

  // ====================== 2. ASHABUL FURUDH ======================
  const pay = (key, share, bagian, keterangan, jenis = "FURUDH") => {
    if (aw[key] <= 0) throw new Error("Invariant gagal: penerima tidak tersedia: " + key);
    allRows.set(key, makeRow(key, share, bagian, keterangan, "PENERIMA", jenis));
  };
  const part = (key, n, d, desc) =>
    pay(key, frac(n, d), n + "/" + d, desc);

  if (aw.suami > 0) {
    part("suami", 1, hasDescendant ? 4 : 2,
      hasDescendant ? "Ada keturunan pewaris." : "Tidak ada keturunan pewaris.");
  }
  if (aw.istri > 0) {
    part("istri", 1, hasDescendant ? 8 : 4,
      (hasDescendant ? "Ada keturunan pewaris." : "Tidak ada keturunan pewaris.") +
      (aw.istri > 1 ? " Bagian kolektif dibagi rata kepada seluruh istri." : ""));
  }

  const umariyatain = !hasDescendant && totalSaudaraAwal < 2 &&
    (aw.suami > 0 || aw.istri > 0) && aw.ayah > 0 && aw.ibu > 0;
  if (aw.ibu > 0) {
    if (umariyatain) {
      const spouse = allRows.get(aw.suami > 0 ? "suami" : "istri");
      const share = mul(sub(ONE, spouse.share), frac(1, 3));
      pay("ibu", share, "1/3 Sisa (Umariyatain)",
        "Sepertiga dari sisa setelah bagian pasangan.");
    } else {
      const sixth = hasDescendant || totalSaudaraAwal >= 2;
      part("ibu", 1, sixth ? 6 : 3, sixth
        ? "Ada keturunan atau sedikitnya dua saudara, termasuk yang mahjub."
        : "Tidak ada keturunan dan jumlah saudara kurang dari dua.");
    }
  }

  const grandmaCount = GRANDMOTHERS.reduce((n, key) => n + aw[key], 0);
  if (grandmaCount > 0) {
    for (const key of GRANDMOTHERS) {
      if (aw[key] > 0) {
        const share = frac(BigInt(aw[key]), 6n * BigInt(grandmaCount));
        pay(key, share, grandmaCount > 1 ? "Bagian dari 1/6 bersama" : "1/6",
          "Nenek yang berhak berbagi 1/6 secara merata.");
      }
    }
  }

  const parentKey = aw.ayah > 0 ? "ayah" : aw.kakek > 0 ? "kakek" : null;
  if (parentKey && hasDescendant) {
    part(parentKey, 1, 6, hasMaleDescendant
      ? "Ada keturunan laki-laki."
      : "Ada keturunan perempuan; dapat menerima sisa bila tersedia.");
  }

  if (aw.anak_perempuan > 0 && aw.anak_laki === 0) {
    const one = aw.anak_perempuan === 1;
    part("anak_perempuan", one ? 1 : 2, one ? 2 : 3,
      "Bagian kolektif anak perempuan tanpa anak laki-laki.");
  }
  if (aw.cucu_perempuan > 0 && aw.cucu_laki === 0) {
    if (aw.anak_perempuan === 1) {
      part("cucu_perempuan", 1, 6,
        "Pelengkap 2/3 bersama satu anak perempuan.");
    } else if (aw.anak_perempuan === 0) {
      const one = aw.cucu_perempuan === 1;
      part("cucu_perempuan", one ? 1 : 2, one ? 2 : 3,
        "Bagian kolektif cucu perempuan dari anak laki-laki tanpa anak dan tanpa cucu laki-laki.");
    }
  }

  const maternalCount = MATERNAL_SIBLINGS.reduce((n, key) => n + aw[key], 0);
  if (maternalCount > 0) {
    const totalMaternal = frac(1, maternalCount === 1 ? 6 : 3);
    for (const key of MATERNAL_SIBLINGS) {
      if (aw[key] > 0) {
        pay(key, mul(totalMaternal, frac(BigInt(aw[key]), BigInt(maternalCount))),
          maternalCount === 1 ? "1/6" : aw[key] === maternalCount ? "1/3" : "Bagian dari 1/3 bersama",
          "Bagian kolektif saudara seibu, dibagi rata tanpa membedakan jenis kelamin.");
      }
    }
  }
  if (aw.saudara_kandung_perempuan > 0 &&
      aw.saudara_kandung_laki === 0 && !hasDescendant) {
    const one = aw.saudara_kandung_perempuan === 1;
    part("saudara_kandung_perempuan", one ? 1 : 2, one ? 2 : 3,
      "Bagian kolektif saudara kandung perempuan dalam cakupan kalalah.");
  }
  if (aw.saudara_seayah_perempuan > 0 &&
      aw.saudara_seayah_laki === 0 && !hasDescendant) {
    if (aw.saudara_kandung_perempuan === 1) {
      part("saudara_seayah_perempuan", 1, 6,
        "Pelengkap 2/3 bersama satu saudara kandung perempuan.");
    } else if (aw.saudara_kandung_perempuan === 0) {
      const one = aw.saudara_seayah_perempuan === 1;
      part("saudara_seayah_perempuan", one ? 1 : 2, one ? 2 : 3,
        "Bagian kolektif saudara seayah perempuan dalam cakupan kalalah.");
    }
  }

  // ====================== 3. PILIH ASHABAH SEBELUM AUL / RADD ======================
  // Pasangan ashabah dibagi 2:1 per orang. BigInt untuk mencegah overflow.
  let ashabah = [];
  let jenisAshabah = "Sisa (Ashabah)";
  const paired = (male, female) => {
    ashabah = [{ key: male, weight: 2n * BigInt(aw[male]), jenis: "ASHABAH_BI_NAFSI" }];
    if (aw[female] > 0) {
      ashabah.push({ key: female, weight: BigInt(aw[female]), jenis: "ASHABAH_BIL_GHAIR" });
      jenisAshabah = "Sisa (Ashabah 2:1)";
    }
  };
  const single = (key, label = "Sisa (Ashabah)") => {
    ashabah = [{ key, weight: 1n,
      jenis: label.includes("ma'al Ghair") ? "ASHABAH_MAAL_GHAIR" : "ASHABAH_BI_NAFSI" }];
    jenisAshabah = label;
  };

  if (aw.anak_laki > 0) paired("anak_laki", "anak_perempuan");
  else if (aw.cucu_laki > 0) paired("cucu_laki", "cucu_perempuan");
  else if (parentKey && !hasMaleDescendant) single(parentKey);
  else if (aw.saudara_kandung_laki > 0) {
    paired("saudara_kandung_laki", "saudara_kandung_perempuan");
  } else if (aw.saudara_kandung_perempuan > 0 && hasFemaleDescendant) {
    single("saudara_kandung_perempuan", "Sisa (Ashabah ma'al Ghair)");
  } else if (aw.saudara_seayah_laki > 0) {
    paired("saudara_seayah_laki", "saudara_seayah_perempuan");
  } else if (aw.saudara_seayah_perempuan > 0 && hasFemaleDescendant) {
    single("saudara_seayah_perempuan", "Sisa (Ashabah ma'al Ghair)");
  } else {
    const collateral = COLLATERALS.find(key => aw[key] > 0);
    if (collateral) single(collateral);
  }

  const activeRows = () => [...allRows.values()].filter(row => row.status !== "MAHJUB");
  let furudh = sumFractions(activeRows());
  let kasus = umariyatain ? "UMARIYATAIN" : "NORMAL";
  let status = "SUCCESS";
  let unresolved = ZERO;
  let pesan = "Perhitungan selesai sesuai aturan dalam cakupan MIRAIDH.";

  // ====================== 4. KASUS AL-MUSYTARAKAH ======================
  // Cakupan buku Kemenag hlm. 60: suami, ibu, ≥2 saudara seibu,
  // saudara kandung laki-laki (dapat bersama saudara kandung perempuan).
  const musytarakahPattern = aw.suami > 0 && maternalCount >= 2 &&
    aw.saudara_kandung_laki > 0 && !hasDescendant && !parentKey;
  if (musytarakahPattern && aw.ibu === 0 && grandmaCount > 0) {
    return unsupported("Pola Musytarakah dengan nenek membutuhkan keputusan acuan fikih tambahan.");
  }

  if (musytarakahPattern && aw.ibu > 0) {
    const keys = [...MATERNAL_SIBLINGS, "saudara_kandung_laki", "saudara_kandung_perempuan"];
    const count = keys.reduce((sum, key) => sum + BigInt(aw[key]), 0n);
    for (const key of keys) {
      if (aw[key] > 0) {
        pay(key, frac(BigInt(aw[key]), 3n * count),
          "Bagian dari 1/3 (Musytarakah)",
          "Bagian 1/3 diterima bersama dan dibagi rata per orang pada kasus Musytarakah sesuai acuan Kemenag.",
          "MUSYTARAKAH");
      }
    }
    kasus = "MUSYTARAKAH";
    pesan = "Perhitungan menggunakan kasus khusus Musytarakah.";
  } else if (cmp(furudh, ONE) > 0) {
    // ====================== 5. AUL ======================
    for (const row of activeRows()) {
      row.share = div(row.share, furudh);
      row.bagian += " ('Aul)";
      row.keterangan += " Bagian akhir dikurangi secara proporsional.";
    }
    kasus = "AUL";
    pesan = "Perhitungan menggunakan metode 'Aul.";
  } else {
    // ====================== 6. SISA: ASHABAH / RADD ======================
    const sisa = sub(ONE, furudh);
    if (ashabah.length > 0 && sisa.n > 0n) {
      const bobot = ashabah.reduce((sum, item) => sum + item.weight, 0n);
      for (const item of ashabah) {
        const share = mul(sisa, frac(item.weight, bobot));
        const old = allRows.get(item.key);
        if (old) {
          old.share = add(old.share, share);
          old.bagian += " + Sisa (Ashabah)";
          old.jenis = "FURUDH_DAN_ASHABAH";
          old.keterangan += " Menerima sisa harta sebagai ashabah.";
        } else {
          const ket = jenisAshabah.includes("2:1")
            ? "Sisa dibagikan dengan rasio dua banding satu per orang."
            : jenisAshabah.includes("ma'al Ghair")
              ? "Menjadi penerima sisa bersama keturunan perempuan."
              : "Menerima seluruh sisa sebagai ashabah.";
          pay(item.key, share, jenisAshabah, ket, item.jenis);
        }
      }
    } else if (ashabah.length === 0 && sisa.n > 0n) {
      const eligible = activeRows().filter(row =>
        row.share.n > 0n && !SPOUSE.includes(row.key));
      if (eligible.length > 0) {
        const totalRadd = sumFractions(eligible);
        for (const row of eligible) {
          row.share = add(row.share, mul(sisa, div(row.share, totalRadd)));
          row.bagian += " + Radd";
          row.jenis = "FURUDH_DAN_RADD";
          row.keterangan += " Sisa dikembalikan secara proporsional.";
        }
        kasus = "RADD";
        pesan = "Perhitungan menggunakan metode Radd (selain pasangan jika ada penerima nasab).";
      } else {
        const spouse = activeRows().find(row => SPOUSE.includes(row.key));
        if (!spouse) return unsupported("Tidak ditemukan penerima sisa dalam cakupan.");
        if (kebijakanSisa === "radd_ke_pasangan") {
          spouse.share = add(spouse.share, sisa);
          spouse.bagian += " + Radd";
          spouse.jenis = "FURUDH_DAN_RADD";
          spouse.keterangan += " Sisa diberikan kepada pasangan sesuai kebijakan backend yang ditetapkan.";
          kasus = "RADD_PASANGAN";
          pesan = "Sisa diberikan kepada pasangan berdasarkan kebijakan yang telah dikonfigurasi.";
        } else {
          unresolved = sisa;
          if (kebijakanSisa === "baitul_mal") {
            kasus = "SISA_BAITUL_MAL";
            pesan = "Sisa untuk Baitul Mal berdasarkan kebijakan backend yang telah dikonfigurasi.";
          } else {
            kasus = "SISA_BELUM_DITENTUKAN";
            status = "UNSUPPORTED_CASE";
            pesan = "Bagian pokok pasangan dihitung; penyaluran sisa memerlukan keputusan acuan fikih. Sisa belum dialokasikan.";
          }
        }
      }
    }
  }

  // Jangan menghilangkan ashabah yang sah bila bagian pokok menghabiskan harta,
  // termasuk pada 'Aul. Bedakan dari mahjub yang terhalang oleh orang lain.
  for (const item of ashabah) {
    if (!allRows.has(item.key)) {
      allRows.set(item.key, makeRow(item.key, ZERO,
        "Ashabah (Tidak ada sisa)",
        "Tidak menerima nominal karena bagian pokok menghabiskan harta.",
        "TIDAK_ADA_SISA", item.jenis));
    }
  }

  // Jika seorang ahli waris yang dimasukkan tidak diklasifikasikan,
  // berhenti daripada diam-diam menghilangkan ahli waris dari hasil.
  for (const key of KEYS) {
    if (raw[key] > 0 && !allRows.has(key)) {
      return unsupported("Ahli waris " + LABEL[key] + " belum dapat diklasifikasikan dalam kombinasi ini.");
    }
  }

  // ====================== 7. KONVERSI PECAHAN KE RUPIAH ======================
  const ordered = [
    ...KEYS.filter(k => allRows.has(k) && allRows.get(k).status !== "MAHJUB")
      .map(k => allRows.get(k)),
    ...KEYS.filter(k => allRows.has(k) && allRows.get(k).status === "MAHJUB")
      .map(k => allRows.get(k))
  ];
  const toAllocate = [...ordered];
  if (unresolved.n > 0n) toAllocate.push({
    key: "__SISA__", count: 1, share: unresolved, status: "SISA"
  });

  const allocations = allocateRupiah(toAllocate, estate);
  const sisaTidakTerbagi = allocations.find(p => p.row.key === "__SISA__")?.nominal_total ?? 0;
  const hasilPembagian = allocations.filter(p => p.row.key !== "__SISA__")
    .map((p, index) => ({
      id_hasil: index + 1,
      jenis_relasi: p.row.key,
      jenis_ahli_waris: LABEL[p.row.key],
      jumlah_orang: p.row.count,
      bagian: p.row.bagian,
      bagian_akhir: fractionText(p.row.share), // pecahan kelompok, kontrak lama
      bagian_per_orang: fractionText(div(p.row.share, frac(p.row.count))),
      persentase_total: percent(p.row.share),
      persentase_per_orang: percent(div(p.row.share, frac(p.row.count))),
      jenis_bagian: p.row.jenis,
      referensi_aturan: referensiAturan(p.row, kasus),
      status_ahli_waris: p.row.status,
      nominal_total: p.nominal_total,
      nominal_per_orang: p.nominal_per_orang,
      nominal_per_orang_min: p.nominal_per_orang_min,
      nominal_per_orang_max: p.nominal_per_orang_max,
      nominal_per_orang_adalah_rata_rata: p.nominal_per_orang_adalah_rata_rata,
      rincian_nominal_per_orang: p.rincian_nominal_per_orang,
      keterangan: p.row.keterangan
    }));

  const total = hasilPembagian.reduce((n, p) => n + BigInt(p.nominal_total), 0n);
  if (total + BigInt(sisaTidakTerbagi) !== estate) {
    throw new Error("Invariant gagal: total nominal tidak sesuai harta bersih.");
  }
  if (kasus === "UMARIYATAIN") pesan = "Perhitungan menggunakan kasus khusus Umariyatain (Gharrawain).";
  return {
    status, kasus, pesan, ringkasan_harta: ringkasan,
    hasil_pembagian: hasilPembagian,
    sisa_tidak_terbagi: sisaTidakTerbagi,
    ringkasan_pembagian: {
      jumlah_ahli_waris_dipilih: v.jumlahAhliWaris,
      // Pada kondisi tidak didukung, hasil sebagian bukan daftar final.
      jumlah_ahli_waris_berhak: status === "SUCCESS"
        ? hasilPembagian.filter(p => p.status_ahli_waris === "PENERIMA")
          .reduce((n, p) => n + p.jumlah_orang, 0)
        : null,
      jumlah_mahjub: hasilPembagian.filter(p => p.status_ahli_waris === "MAHJUB")
        .reduce((n, p) => n + p.jumlah_orang, 0),
      jumlah_tidak_ada_sisa: hasilPembagian.filter(p => p.status_ahli_waris === "TIDAK_ADA_SISA")
        .reduce((n, p) => n + p.jumlah_orang, 0),
      total_nominal_terbagi: Number(total),
      persentase_terbagi: percent(frac(total, estate)),
      terbagi_penuh: status === "SUCCESS" && unresolved.n === 0n && sisaTidakTerbagi === 0
    },
    disclaimer: DISCLAIMER
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { hitungWarisan, validasiInput, getDaftarRelasi };
}
