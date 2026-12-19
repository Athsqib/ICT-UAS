/**
 * Modul Mesin Perhitungan Faraidh - MIRAIDH (Versi Lengkap)
 * Mencakup:
 * - Validasi harta, biaya jenazah, utang, dan batas wasiat (maks. 1/3)
 * - Ahli waris inti & perluasan (suami, istri, ayah, ibu, kakek, nenek,
 *   anak, cucu dari anak laki-laki, saudara kandung/seayah/seibu)
 * - Aturan Hijab (penghalang waris)
 * - Kasus Khusus: Umariyatain (Garrawain), 'Aul, dan Radd
 */

function hitungWarisan(input) {
  // 1. VALIDASI INPUT
  const validasi = validasiInput(input);
  if (!validasi.isValid) {
    return {
      status: "VALIDATION_ERROR",
      pesan: validasi.pesan,
      ringkasan_harta: null,
      hasil_pembagian: [],
      sisa_tidak_terbagi: 0
    };
  }

  // 2. KALKULASI HARTA BERSIH
  const totalHarta = input.harta.reduce((sum, item) => sum + Number(item.nominal), 0);
  const totalKewajiban = (input.kewajiban || []).reduce((sum, item) => sum + Number(item.nominal), 0);
  const hartaBersih = totalHarta - totalKewajiban;

  if (hartaBersih <= 0) {
    return {
      status: "VALIDATION_ERROR",
      pesan: "Harta habis digunakan untuk melunasi kewajiban pewaris, tidak ada harta yang dapat dibagikan.",
      ringkasan_harta: {
        total_harta: totalHarta,
        total_kewajiban: totalKewajiban,
        harta_bersih: hartaBersih
      },
      hasil_pembagian: [],
      sisa_tidak_terbagi: 0
    };
  }

  // 3. REKAP JUMLAH AHLI WARIS
  const aw = {
    suami: 0,
    istri: 0,
    ayah: 0,
    ibu: 0,
    kakek: 0, // Kakek dari ayah
    nenek: 0, // Nenek dari ibu/ayah
    anak_laki: 0,
    anak_perempuan: 0,
    cucu_laki: 0, // Dari anak laki-laki
    cucu_perempuan: 0, // Dari anak laki-laki
    saudara_kandung_laki: 0,
    saudara_kandung_perempuan: 0,
    saudara_seayah_laki: 0,
    saudara_seayah_perempuan: 0,
    saudara_seibu: 0
  };

  for (const item of input.ahli_waris) {
    if (Object.prototype.hasOwnProperty.call(aw, item.jenis_relasi)) {
      aw[item.jenis_relasi] += Number(item.jumlah);
    }
  }

  // 4. TERAPKAN ATURAN HIJAB (PENGHALANG WARIS)
  const daftarMahjub = [];
  const tandaiMahjub = (label, jumlah, alasan) => {
    if (jumlah > 0) {
      daftarMahjub.push({
        jenis_ahli_waris: label,
        jumlah_orang: jumlah,
        bagian: "Mahjub (Terhalang)",
        unit: 0,
        isAshabah: false,
        keterangan: alasan
      });
    }
  };

  const hasChild = aw.anak_laki > 0 || aw.anak_perempuan > 0;
  const hasDescendant = hasChild || aw.cucu_laki > 0 || aw.cucu_perempuan > 0;
  const hasMaleDescendant = aw.anak_laki > 0 || aw.cucu_laki > 0;

  // Kakek terhalang oleh Ayah
  if (aw.kakek > 0 && aw.ayah > 0) {
    tandaiMahjub("Kakek", aw.kakek, "Terhalang (mahjub) karena adanya ayah.");
    aw.kakek = 0;
  }

  // Nenek terhalang oleh Ibu
  if (aw.nenek > 0 && aw.ibu > 0) {
    tandaiMahjub("Nenek", aw.nenek, "Terhalang (mahjub) karena adanya ibu.");
    aw.nenek = 0;
  }

  // Cucu laki-laki & perempuan terhalang oleh Anak laki-laki
  if (aw.anak_laki > 0) {
    if (aw.cucu_laki > 0) {
      tandaiMahjub("Cucu Laki-laki", aw.cucu_laki, "Terhalang (mahjub) karena adanya anak laki-laki.");
      aw.cucu_laki = 0;
    }
    if (aw.cucu_perempuan > 0) {
      tandaiMahjub("Cucu Perempuan", aw.cucu_perempuan, "Terhalang (mahjub) karena adanya anak laki-laki.");
      aw.cucu_perempuan = 0;
    }
  }
  // Cucu perempuan juga terhalang oleh 2+ anak perempuan jika tidak ada cucu laki-laki
  if (aw.anak_perempuan >= 2 && aw.cucu_perempuan > 0 && aw.cucu_laki === 0) {
    tandaiMahjub("Cucu Perempuan", aw.cucu_perempuan, "Terhalang (mahjub) karena adanya 2 anak perempuan atau lebih dan tidak ada cucu laki-laki.");
    aw.cucu_perempuan = 0;
  }

  // Semua saudara terhalang oleh keturunan laki-laki atau ayah
  if (hasMaleDescendant || aw.ayah > 0) {
    const alasan = hasMaleDescendant
      ? "Terhalang (mahjub) karena adanya keturunan laki-laki (anak/cucu laki-laki)."
      : "Terhalang (mahjub) karena adanya ayah.";

    if (aw.saudara_kandung_laki > 0) { tandaiMahjub("Saudara Kandung Laki-laki", aw.saudara_kandung_laki, alasan); aw.saudara_kandung_laki = 0; }
    if (aw.saudara_kandung_perempuan > 0) { tandaiMahjub("Saudara Kandung Perempuan", aw.saudara_kandung_perempuan, alasan); aw.saudara_kandung_perempuan = 0; }
    if (aw.saudara_seayah_laki > 0) { tandaiMahjub("Saudara Seayah Laki-laki", aw.saudara_seayah_laki, alasan); aw.saudara_seayah_laki = 0; }
    if (aw.saudara_seayah_perempuan > 0) { tandaiMahjub("Saudara Seayah Perempuan", aw.saudara_seayah_perempuan, alasan); aw.saudara_seayah_perempuan = 0; }
    if (aw.saudara_seibu > 0) { tandaiMahjub("Saudara Seibu", aw.saudara_seibu, alasan); aw.saudara_seibu = 0; }
  }

  // Saudara seibu juga terhalang oleh keturunan perempuan atau kakek
  if (aw.saudara_seibu > 0 && (hasDescendant || aw.kakek > 0)) {
    const alasan = hasDescendant
      ? "Terhalang (mahjub) karena pewaris memiliki keturunan."
      : "Terhalang (mahjub) karena adanya kakek.";
    tandaiMahjub("Saudara Seibu", aw.saudara_seibu, alasan);
    aw.saudara_seibu = 0;
  }

  // Saudara seayah terhalang oleh saudara kandung laki-laki
  if (aw.saudara_kandung_laki > 0) {
    if (aw.saudara_seayah_laki > 0) {
      tandaiMahjub("Saudara Seayah Laki-laki", aw.saudara_seayah_laki, "Terhalang (mahjub) karena adanya saudara kandung laki-laki.");
      aw.saudara_seayah_laki = 0;
    }
    if (aw.saudara_seayah_perempuan > 0) {
      tandaiMahjub("Saudara Seayah Perempuan", aw.saudara_seayah_perempuan, "Terhalang (mahjub) karena adanya saudara kandung laki-laki.");
      aw.saudara_seayah_perempuan = 0;
    }
  }

  // Saudara seayah perempuan terhalang oleh 2+ saudara kandung perempuan (jika tidak ada saudara seayah laki-laki)
  if (aw.saudara_kandung_perempuan >= 2 && aw.saudara_seayah_perempuan > 0 && aw.saudara_seayah_laki === 0) {
    tandaiMahjub("Saudara Seayah Perempuan", aw.saudara_seayah_perempuan, "Terhalang (mahjub) karena adanya 2 saudara kandung perempuan atau lebih.");
    aw.saudara_seayah_perempuan = 0;
  }

  const totalSaudara =
    aw.saudara_kandung_laki +
    aw.saudara_kandung_perempuan +
    aw.saudara_seayah_laki +
    aw.saudara_seayah_perempuan +
    aw.saudara_seibu;

  // 5. PERHITUNGAN ASHABUL FURUDH (BASIS KPK 24)
  const BASIS = 24;
  let furudhUnits = 0;
  const daftarPenerima = [];

  // A. SUAMI
  if (aw.suami > 0) {
    const unit = hasDescendant ? 6 : 12; // 1/4 atau 1/2
    furudhUnits += unit;
    daftarPenerima.push({
      jenis_ahli_waris: "Suami",
      jumlah_orang: aw.suami,
      bagian: hasDescendant ? "1/4" : "1/2",
      unit,
      isAshabah: false,
      isSpouse: true,
      keterangan: hasDescendant
        ? "Mendapat 1/4 karena pewaris memiliki keturunan."
        : "Mendapat 1/2 karena pewaris tidak memiliki keturunan."
    });
  }

  // B. ISTRI
  if (aw.istri > 0) {
    const unit = hasDescendant ? 3 : 6; // 1/8 atau 1/4
    furudhUnits += unit;
    const ketJumlah = aw.istri > 1 ? ` (dibagi rata untuk ${aw.istri} istri)` : "";
    daftarPenerima.push({
      jenis_ahli_waris: "Istri",
      jumlah_orang: aw.istri,
      bagian: hasDescendant ? "1/8" : "1/4",
      unit,
      isAshabah: false,
      isSpouse: true,
      keterangan: hasDescendant
        ? `Mendapat 1/8 karena pewaris memiliki keturunan${ketJumlah}.`
        : `Mendapat 1/4 karena pewaris tidak memiliki keturunan${ketJumlah}.`
    });
  }

  // Cek Umariyatain (Garrawain): Hanya Pasangan + Ayah + Ibu tanpa keturunan & tanpa 2+ saudara
  const isUmariyatain =
    !hasDescendant &&
    totalSaudara < 2 &&
    (aw.suami > 0 || aw.istri > 0) &&
    aw.ayah > 0 &&
    aw.ibu > 0;

  // C. IBU
  if (aw.ibu > 0) {
    if (isUmariyatain) {
      const sisaSetelahPasangan = BASIS - furudhUnits;
      const unitIbu = sisaSetelahPasangan / 3;
      furudhUnits += unitIbu;
      daftarPenerima.push({
        jenis_ahli_waris: "Ibu",
        jumlah_orang: 1,
        bagian: "1/3 Sisa (Umariyatain)",
        unit: unitIbu,
        isAshabah: false,
        isSpouse: false,
        keterangan: "Mendapat 1/3 dari sisa harta setelah bagian pasangan (kasus Umariyatain)."
      });
    } else {
      const dapatSeperEnam = hasDescendant || totalSaudara >= 2;
      const unit = dapatSeperEnam ? 4 : 8; // 1/6 atau 1/3
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: "Ibu",
        jumlah_orang: 1,
        bagian: dapatSeperEnam ? "1/6" : "1/3",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: dapatSeperEnam
          ? "Mendapat 1/6 karena pewaris memiliki keturunan atau 2 saudara/lebih."
          : "Mendapat 1/3 karena pewaris tidak memiliki keturunan dan saudara kurang dari 2."
      });
    }
  }

  // D. NENEK (jika Ibu tidak ada)
  if (aw.nenek > 0) {
    const unit = 4; // 1/6
    furudhUnits += unit;
    daftarPenerima.push({
      jenis_ahli_waris: "Nenek",
      jumlah_orang: aw.nenek,
      bagian: "1/6",
      unit,
      isAshabah: false,
      isSpouse: false,
      keterangan: "Mendapat 1/6 karena tidak ada ibu."
    });
  }

  // E. AYAH / KAKEK
  let ayahAtauKakekEntry = null;
  const labelAyahKakek = aw.ayah > 0 ? "Ayah" : "Kakek";
  if (aw.ayah > 0 || aw.kakek > 0) {
    if (hasMaleDescendant) {
      const unit = 4; // 1/6
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: labelAyahKakek,
        jumlah_orang: 1,
        bagian: "1/6",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: `Mendapat 1/6 karena pewaris memiliki keturunan laki-laki.`
      });
    } else if (hasDescendant) {
      const unit = 4; // 1/6 + potensi sisa
      furudhUnits += unit;
      ayahAtauKakekEntry = {
        jenis_ahli_waris: labelAyahKakek,
        jumlah_orang: 1,
        bagian: "1/6",
        unit,
        isAshabah: true,
        isSpouse: false,
        keterangan: "Mendapat 1/6 karena pewaris memiliki keturunan perempuan."
      };
      daftarPenerima.push(ayahAtauKakekEntry);
    } else {
      ayahAtauKakekEntry = {
        jenis_ahli_waris: labelAyahKakek,
        jumlah_orang: 1,
        bagian: "Sisa (Ashabah)",
        unit: 0,
        isAshabah: true,
        isSpouse: false,
        keterangan: "Mendapat seluruh sisa harta (Ashabah) karena pewaris tidak memiliki keturunan."
      };
      daftarPenerima.push(ayahAtauKakekEntry);
    }
  }

  // F. ANAK PEREMPUAN (jika tanpa anak laki-laki)
  if (aw.anak_perempuan > 0 && aw.anak_laki === 0) {
    const unit = aw.anak_perempuan === 1 ? 12 : 16; // 1/2 atau 2/3
    furudhUnits += unit;
    daftarPenerima.push({
      jenis_ahli_waris: "Anak Perempuan",
      jumlah_orang: aw.anak_perempuan,
      bagian: aw.anak_perempuan === 1 ? "1/2" : "2/3",
      unit,
      isAshabah: false,
      isSpouse: false,
      keterangan: aw.anak_perempuan === 1
        ? "Mendapat 1/2 karena anak perempuan tunggal tanpa anak laki-laki."
        : `Mendapat 2/3 karena berjumlah ${aw.anak_perempuan} orang tanpa anak laki-laki.`
    });
  }

  // G. CUCU PEREMPUAN (jika tanpa anak laki-laki & tanpa cucu laki-laki)
  if (aw.cucu_perempuan > 0 && aw.cucu_laki === 0) {
    if (aw.anak_perempuan === 1) {
      const unit = 4; // 1/6 pelengkap 2/3
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: "Cucu Perempuan",
        jumlah_orang: aw.cucu_perempuan,
        bagian: "1/6",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: "Mendapat 1/6 sebagai pelengkap bagian 2/3 bersama 1 anak perempuan."
      });
    } else if (aw.anak_perempuan === 0) {
      const unit = aw.cucu_perempuan === 1 ? 12 : 16;
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: "Cucu Perempuan",
        jumlah_orang: aw.cucu_perempuan,
        bagian: aw.cucu_perempuan === 1 ? "1/2" : "2/3",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: aw.cucu_perempuan === 1
          ? "Mendapat 1/2 karena tunggal dan tidak ada anak."
          : `Mendapat 2/3 karena berjumlah ${aw.cucu_perempuan} orang dan tidak ada anak.`
      });
    }
  }

  // H. SAUDARA SEIBU (jika tidak terhalang)
  if (aw.saudara_seibu > 0) {
    const unit = aw.saudara_seibu === 1 ? 4 : 8; // 1/6 atau 1/3 dibagi rata
    furudhUnits += unit;
    daftarPenerima.push({
      jenis_ahli_waris: "Saudara Seibu",
      jumlah_orang: aw.saudara_seibu,
      bagian: aw.saudara_seibu === 1 ? "1/6" : "1/3",
      unit,
      isAshabah: false,
      isSpouse: false,
      keterangan: aw.saudara_seibu === 1
        ? "Mendapat 1/6 karena seorang diri dalam kondisi kalalah."
        : `Mendapat 1/3 dibagi rata untuk ${aw.saudara_seibu} saudara seibu (laki-laki & perempuan sama besar).`
    });
  }

  // I. SAUDARA KANDUNG PEREMPUAN (Ashabul Furudh jika tanpa saudara kandung laki-laki & tanpa keturunan perempuan)
  if (aw.saudara_kandung_perempuan > 0 && aw.saudara_kandung_laki === 0 && !hasDescendant) {
    const unit = aw.saudara_kandung_perempuan === 1 ? 12 : 16;
    furudhUnits += unit;
    daftarPenerima.push({
      jenis_ahli_waris: "Saudara Kandung Perempuan",
      jumlah_orang: aw.saudara_kandung_perempuan,
      bagian: aw.saudara_kandung_perempuan === 1 ? "1/2" : "2/3",
      unit,
      isAshabah: false,
      isSpouse: false,
      keterangan: aw.saudara_kandung_perempuan === 1
        ? "Mendapat 1/2 karena tunggal dalam kondisi kalalah."
        : `Mendapat 2/3 karena berjumlah ${aw.saudara_kandung_perempuan} orang.`
    });
  }

  // J. SAUDARA SEAYAH PEREMPUAN (Ashabul Furudh jika tanpa saudara seayah laki-laki & tanpa keturunan perempuan)
  if (aw.saudara_seayah_perempuan > 0 && aw.saudara_seayah_laki === 0 && !hasDescendant) {
    if (aw.saudara_kandung_perempuan === 1) {
      const unit = 4; // 1/6 pelengkap 2/3
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: "Saudara Seayah Perempuan",
        jumlah_orang: aw.saudara_seayah_perempuan,
        bagian: "1/6",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: "Mendapat 1/6 sebagai pelengkap 2/3 bersama 1 saudara kandung perempuan."
      });
    } else if (aw.saudara_kandung_perempuan === 0) {
      const unit = aw.saudara_seayah_perempuan === 1 ? 12 : 16;
      furudhUnits += unit;
      daftarPenerima.push({
        jenis_ahli_waris: "Saudara Seayah Perempuan",
        jumlah_orang: aw.saudara_seayah_perempuan,
        bagian: aw.saudara_seayah_perempuan === 1 ? "1/2" : "2/3",
        unit,
        isAshabah: false,
        isSpouse: false,
        keterangan: aw.saudara_seayah_perempuan === 1
          ? "Mendapat 1/2 karena tunggal dalam kondisi kalalah."
          : `Mendapat 2/3 karena berjumlah ${aw.saudara_seayah_perempuan} orang.`
      });
    }
  }

  // 6. PENANGANAN 'AUL, ASHABAH, DAN RADD
  let pembagiAkhir = BASIS;
  let statusKasus = "NORMAL";

  if (furudhUnits > BASIS) {
    // KASUS 'AUL: Penyebut dinaikkan sebesar total unit agar proporsional
    pembagiAkhir = furudhUnits;
    statusKasus = "AUL";
  } else if (furudhUnits < BASIS) {
    const sisaUnits = BASIS - furudhUnits;

    if (aw.anak_laki > 0) {
      const totalBobot = aw.anak_laki * 2 + aw.anak_perempuan;
      daftarPenerima.push({
        jenis_ahli_waris: "Anak Laki-laki",
        jumlah_orang: aw.anak_laki,
        bagian: aw.anak_perempuan > 0 ? "Sisa (Ashabah 2:1)" : "Sisa (Ashabah)",
        unit: sisaUnits * ((aw.anak_laki * 2) / totalBobot),
        isAshabah: true,
        isSpouse: false,
        keterangan: aw.anak_perempuan > 0
          ? "Menjadi Ashabah bersama anak perempuan dengan rasio 2:1."
          : "Mengambil seluruh sisa harta (Ashabah)."
      });
      if (aw.anak_perempuan > 0) {
        daftarPenerima.push({
          jenis_ahli_waris: "Anak Perempuan",
          jumlah_orang: aw.anak_perempuan,
          bagian: "Sisa (Ashabah 2:1)",
          unit: sisaUnits * (aw.anak_perempuan / totalBobot),
          isAshabah: true,
          isSpouse: false,
          keterangan: "Menjadi Ashabah bil Ghair bersama anak laki-laki dengan rasio 1:2."
        });
      }
    } else if (aw.cucu_laki > 0) {
      const totalBobot = aw.cucu_laki * 2 + aw.cucu_perempuan;
      daftarPenerima.push({
        jenis_ahli_waris: "Cucu Laki-laki",
        jumlah_orang: aw.cucu_laki,
        bagian: aw.cucu_perempuan > 0 ? "Sisa (Ashabah 2:1)" : "Sisa (Ashabah)",
        unit: sisaUnits * ((aw.cucu_laki * 2) / totalBobot),
        isAshabah: true,
        isSpouse: false,
        keterangan: "Mengambil sisa harta sebagai Ashabah."
      });
      if (aw.cucu_perempuan > 0) {
        daftarPenerima.push({
          jenis_ahli_waris: "Cucu Perempuan",
          jumlah_orang: aw.cucu_perempuan,
          bagian: "Sisa (Ashabah 2:1)",
          unit: sisaUnits * (aw.cucu_perempuan / totalBobot),
          isAshabah: true,
          isSpouse: false,
          keterangan: "Menjadi Ashabah bil Ghair bersama cucu laki-laki."
        });
      }
    } else if (ayahAtauKakekEntry) {
      ayahAtauKakekEntry.unit += sisaUnits;
      if (hasDescendant) {
        ayahAtauKakekEntry.bagian = "1/6 + Sisa (Ashabah)";
        ayahAtauKakekEntry.keterangan = "Mendapat 1/6 (Furudh) ditambah sisa harta (Ashabah).";
      }
    } else if (aw.saudara_kandung_laki > 0) {
      const totalBobot = aw.saudara_kandung_laki * 2 + aw.saudara_kandung_perempuan;
      daftarPenerima.push({
        jenis_ahli_waris: "Saudara Kandung Laki-laki",
        jumlah_orang: aw.saudara_kandung_laki,
        bagian: aw.saudara_kandung_perempuan > 0 ? "Sisa (Ashabah 2:1)" : "Sisa (Ashabah)",
        unit: sisaUnits * ((aw.saudara_kandung_laki * 2) / totalBobot),
        isAshabah: true,
        isSpouse: false,
        keterangan: "Mengambil sisa harta sebagai Ashabah."
      });
      if (aw.saudara_kandung_perempuan > 0) {
        daftarPenerima.push({
          jenis_ahli_waris: "Saudara Kandung Perempuan",
          jumlah_orang: aw.saudara_kandung_perempuan,
          bagian: "Sisa (Ashabah 2:1)",
          unit: sisaUnits * (aw.saudara_kandung_perempuan / totalBobot),
          isAshabah: true,
          isSpouse: false,
          keterangan: "Menjadi Ashabah bil Ghair bersama saudara kandung laki-laki."
        });
      }
    } else if (aw.saudara_kandung_perempuan > 0 && hasDescendant) {
      // Ashabah ma'al ghair
      daftarPenerima.push({
        jenis_ahli_waris: "Saudara Kandung Perempuan",
        jumlah_orang: aw.saudara_kandung_perempuan,
        bagian: "Sisa (Ashabah ma'al Ghair)",
        unit: sisaUnits,
        isAshabah: true,
        isSpouse: false,
        keterangan: "Menjadi Ashabah ma'al Ghair karena bersama keturunan perempuan."
      });
    } else if (aw.saudara_seayah_laki > 0) {
      const totalBobot = aw.saudara_seayah_laki * 2 + aw.saudara_seayah_perempuan;
      daftarPenerima.push({
        jenis_ahli_waris: "Saudara Seayah Laki-laki",
        jumlah_orang: aw.saudara_seayah_laki,
        bagian: aw.saudara_seayah_perempuan > 0 ? "Sisa (Ashabah 2:1)" : "Sisa (Ashabah)",
        unit: sisaUnits * ((aw.saudara_seayah_laki * 2) / totalBobot),
        isAshabah: true,
        isSpouse: false,
        keterangan: "Mengambil sisa harta sebagai Ashabah."
      });
      if (aw.saudara_seayah_perempuan > 0) {
        daftarPenerima.push({
          jenis_ahli_waris: "Saudara Seayah Perempuan",
          jumlah_orang: aw.saudara_seayah_perempuan,
          bagian: "Sisa (Ashabah 2:1)",
          unit: sisaUnits * (aw.saudara_seayah_perempuan / totalBobot),
          isAshabah: true,
          isSpouse: false,
          keterangan: "Menjadi Ashabah bil Ghair bersama saudara seayah laki-laki."
        });
      }
    } else {
      // KASUS RADD: Tidak ada Ashabah, sisa dikembalikan ke Ashhabul Furudh selain pasangan
      const penerimaRadd = daftarPenerima.filter((p) => !p.isSpouse);
      if (penerimaRadd.length > 0) {
        const totalUnitRadd = penerimaRadd.reduce((sum, p) => sum + p.unit, 0);
        for (const p of penerimaRadd) {
          p.unit += sisaUnits * (p.unit / totalUnitRadd);
          p.bagian += " + Radd";
          p.keterangan += " Mendapat tambahan Radd (pengembalian sisa proporsional).";
        }
        statusKasus = "RADD";
      } else {
        // Hanya pasangan saja tanpa ahli waris nasab -> sisa ke Baitul Mal / diserahkan ke pasangan sesuai kebijakan
        return {
          status: "SUCCESS",
          kasus: "SISA_BAITUL_MAL",
          pesan: "Perhitungan selesai. Karena hanya ada pasangan (suami/istri), sisa harta diserahkan ke Baitul Mal.",
          ringkasan_harta: { total_harta: totalHarta, total_kewajiban: totalKewajiban, harta_bersih: hartaBersih },
          hasil_pembagian: daftarPenerima.concat(daftarMahjub).map((p, idx) => ({
            id_hasil: idx + 1,
            jenis_ahli_waris: p.jenis_ahli_waris,
            jumlah_orang: p.jumlah_orang,
            bagian: p.bagian,
            nominal_total: Math.round((p.unit / BASIS) * hartaBersih),
            nominal_per_orang: Math.round(((p.unit / BASIS) * hartaBersih) / p.jumlah_orang),
            keterangan: p.keterangan
          })),
          sisa_tidak_terbagi: Math.round((sisaUnits / BASIS) * hartaBersih)
        };
      }
    }
  }

  // 7. KONVERSI UNIT KE NOMINAL RUPIAH
  let totalTerbagi = 0;
  const hasilPembagian = daftarPenerima.map((p, index) => {
    const nominalTotal = Math.round((p.unit / pembagiAkhir) * hartaBersih);
    totalTerbagi += nominalTotal;
    return {
      id_hasil: index + 1,
      jenis_ahli_waris: p.jenis_ahli_waris,
      jumlah_orang: p.jumlah_orang,
      bagian: statusKasus === "AUL" ? `${p.bagian} ('Aul)` : p.bagian,
      nominal_total: nominalTotal,
      nominal_per_orang: Math.round(nominalTotal / p.jumlah_orang),
      keterangan: p.keterangan
    };
  });

  // Penyesuaian selisih pembulatan Rp 1
  const selisihPembulatan = hartaBersih - totalTerbagi;
  if (selisihPembulatan !== 0 && hasilPembagian.length > 0) {
    const lastIdx = hasilPembagian.length - 1;
    hasilPembagian[lastIdx].nominal_total += selisihPembulatan;
    hasilPembagian[lastIdx].nominal_per_orang = Math.round(
      hasilPembagian[lastIdx].nominal_total / hasilPembagian[lastIdx].jumlah_orang
    );
  }

  // Gabungkan daftar ahli waris yang terhalang (mahjub) di bagian bawah
  daftarMahjub.forEach((m) => {
    hasilPembagian.push({
      id_hasil: hasilPembagian.length + 1,
      jenis_ahli_waris: m.jenis_ahli_waris,
      jumlah_orang: m.jumlah_orang,
      bagian: m.bagian,
      nominal_total: 0,
      nominal_per_orang: 0,
      keterangan: m.keterangan
    });
  });

  const pesanKasus =
    statusKasus === "AUL"
      ? "Perhitungan berhasil menggunakan metode 'Aul (pengurangan proporsional karena total bagian melebihi 1)."
      : statusKasus === "RADD"
      ? "Perhitungan berhasil menggunakan metode Radd (pengembalian sisa proporsional kepada Ashhabul Furudh selain pasangan)."
      : isUmariyatain
      ? "Perhitungan berhasil menggunakan kasus khusus Umariyatain (Garrawain)."
      : "Perhitungan pembagian warisan berhasil dilakukan sesuai ketentuan Faraidh.";

  return {
    status: "SUCCESS",
    kasus: isUmariyatain ? "UMARIYATAIN" : statusKasus,
    pesan: pesanKasus,
    ringkasan_harta: {
      total_harta: totalHarta,
      total_kewajiban: totalKewajiban,
      harta_bersih: hartaBersih
    },
    hasil_pembagian: hasilPembagian,
    sisa_tidak_terbagi: 0
  };
}

function validasiInput(input) {
  if (!input || !input.harta || input.harta.length === 0) {
    return { isValid: false, pesan: "Data harta peninggalan wajib diisi." };
  }

  let totalHarta = 0;
  for (const h of input.harta) {
    if (isNaN(h.nominal) || Number(h.nominal) <= 0) {
      return { isValid: false, pesan: `Nominal harta "${h.nama_harta || "Harta"}" harus lebih dari 0.` };
    }
    totalHarta += Number(h.nominal);
  }

  let biayaJenazah = 0;
  let hutang = 0;
  let wasiat = 0;

  for (const k of input.kewajiban || []) {
    if (isNaN(k.nominal) || Number(k.nominal) < 0) {
      return { isValid: false, pesan: `Nominal kewajiban "${k.jenis_kewajiban || "Kewajiban"}" tidak boleh negatif.` };
    }
    const jenis = (k.jenis_kewajiban || "").toLowerCase();
    if (jenis.includes("jenazah")) biayaJenazah += Number(k.nominal);
    else if (jenis.includes("hutang") || jenis.includes("utang")) hutang += Number(k.nominal);
    else if (jenis.includes("wasiat")) wasiat += Number(k.nominal);
  }

  const hartaSetelahUtang = totalHarta - biayaJenazah - hutang;
  // Perbaikan edge case: harta habis untuk jenazah/utang tapi masih ada wasiat
  if (hartaSetelahUtang <= 0 && wasiat > 0) {
    return { isValid: false, pesan: "Wasiat tidak dapat ditunaikan karena harta habis untuk biaya jenazah dan pelunasan utang." };
  }
  if (hartaSetelahUtang > 0 && wasiat > hartaSetelahUtang / 3) {
    return { isValid: false, pesan: "Nominal wasiat melebihi batas maksimal syariat (1/3 dari harta setelah biaya jenazah dan utang)." };
  }

  if (!input.ahli_waris || input.ahli_waris.length === 0) {
    return { isValid: false, pesan: "Minimal harus ada 1 ahli waris yang dimasukkan." };
  }

  const count = {
    suami: 0, istri: 0, ayah: 0, ibu: 0, kakek: 0, nenek: 0,
    anak_laki: 0, anak_perempuan: 0, cucu_laki: 0, cucu_perempuan: 0,
    saudara_kandung_laki: 0, saudara_kandung_perempuan: 0,
    saudara_seayah_laki: 0, saudara_seayah_perempuan: 0, saudara_seibu: 0
  };

  for (const aw of input.ahli_waris) {
    if (Number(aw.jumlah) < 0 || isNaN(aw.jumlah)) {
      return { isValid: false, pesan: "Jumlah ahli waris tidak valid." };
    }
    if (Object.prototype.hasOwnProperty.call(count, aw.jenis_relasi)) {
      count[aw.jenis_relasi] += Number(aw.jumlah);
    }
  }

  const totalOrang = Object.values(count).reduce((a, b) => a + b, 0);
  if (totalOrang <= 0) {
    return { isValid: false, pesan: "Jumlah ahli waris harus minimal 1 orang." };
  }
  if (count.suami > 0 && count.istri > 0) {
    return { isValid: false, pesan: "Data tidak valid: Pewaris tidak dapat memiliki suami dan istri sekaligus." };
  }
  if (count.suami > 1 || count.ayah > 1 || count.ibu > 1 || count.kakek > 1) {
    return { isValid: false, pesan: "Jumlah suami, ayah, ibu, atau kakek tidak boleh lebih dari 1 orang." };
  }
  if (count.istri > 4) {
    return { isValid: false, pesan: "Jumlah istri maksimal 4 orang." };
  }

  return { isValid: true, pesan: "Valid" };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { hitungWarisan, validasiInput };
}"use strict";

/**
 * MIRAIDH — Mesin perhitungan warisan (CommonJS / Node.js).
 * Acuan: SKPL MIRAIDH dan Panduan Praktis Pembagian Waris, Kemenag RI (2013).
 *
 * Cakupan: ahli waris inti, kakek dari ayah, nenek satu tingkat dari ayah/ibu,
 * cucu satu tingkat dari anak laki-laki, saudara kandung/seayah/seibu.
 * Harta harus merupakan milik pewaris yang siap dihitung (bukan seluruh
 * harta bersama); ahli waris diasumsikan memenuhi syarat kewarisan.
 * Wasiat standar diasumsikan sah, untuk bukan ahli waris, maksimal 1/3.
 * Kakek bersama saudara kandung/seayah, kasus wasiat khusus, dan nasab
 * di luar cakupan harus dirujuk ke ahli; jangan memaksakan hasil.
 *
 * Panggil hitungWarisan(input, options?) atau validasiInput(input).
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
  saudara_seibu: "Saudara Seibu"
});

const KEYS = Object.keys(LABEL);
const SPOUSE = ["suami", "istri"];
const SISTERS_BROTHERS = [
  "saudara_kandung_laki", "saudara_kandung_perempuan",
  "saudara_seayah_laki", "saudara_seayah_perempuan", "saudara_seibu"
];
const SIDE_SIBLINGS = [
  "saudara_seayah_laki", "saudara_seayah_perempuan"
];
const FULL_AND_SIDE = [
  "saudara_kandung_laki", "saudara_kandung_perempuan", ...SIDE_SIBLINGS
];
const GRANDMOTHERS = ["nenek", "nenek_dari_ayah", "nenek_dari_ibu"];
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const DISCLAIMER = "Simulasi edukatif berdasarkan data dan cakupan aturan MIRAIDH; bukan penetapan hukum waris. Verifikasi dengan ahli faraidh atau pihak berwenang sebelum pembagian nyata.";

const JENIS_KEWAJIBAN = Object.freeze({
  "jenazah": "jenazah",
  "biaya jenazah": "jenazah",
  "biaya pengurusan jenazah": "jenazah",
  "pengurusan jenazah": "jenazah",
  "biaya pemakaman": "jenazah",
  "biaya perawatan jenazah": "jenazah",
  "biaya penguburan": "jenazah",
  "tajhiz": "jenazah",
  "utang": "utang",
  "hutang": "utang",
  "pelunasan utang": "utang",
  "pelunasan hutang": "utang",
  "utang pewaris": "utang",
  "hutang pewaris": "utang",
  "wasiat": "wasiat"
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
  for (const key of ["suami", "ayah", "ibu", "kakek", "nenek_dari_ayah", "nenek_dari_ibu"]) {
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
    ringkasan: {
      total_harta: Number(totalHarta),
      total_kewajiban: Number(totalKewajiban),
      harta_bersih: Number(hartaBersih),
      biaya_jenazah: Number(biayaJenazah),
      utang: Number(utang),
      wasiat: Number(wasiat)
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
  const makeRow = (key, share, bagian, keterangan, status = "PENERIMA") => ({
    key, count: raw[key], share, bagian, keterangan, status
  });
  const block = (key, reason) => {
    if (aw[key] > 0) {
      allRows.set(key, makeRow(key, ZERO, "Mahjub (Terhalang)",
        reason, "MAHJUB"));
      aw[key] = 0;
    }
  };
  const blockMany = (keys, reason) => keys.forEach(key => block(key, reason));

  // Hitung jumlah saudara SEBELUM hijab: saudara yang mahjub tetap dapat
  // memengaruhi fardh ibu (Kemenag, hlm. 39–40).
  const totalSaudaraAwal = SISTERS_BROTHERS.reduce((n, key) => n + raw[key], 0);
  if (aw.ayah > 0) {
    block("kakek", "Terhalang oleh ayah.");
    blockMany(SISTERS_BROTHERS, "Terhalang oleh ayah.");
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
    blockMany(SISTERS_BROTHERS, "Terhalang oleh keturunan laki-laki.");
  }
  if (hasDescendant || aw.kakek > 0) {
    block("saudara_seibu", hasDescendant
      ? "Terhalang oleh keturunan pewaris." : "Terhalang oleh kakek dari ayah.");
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

  // ====================== 2. ASHABUL FURUDH ======================
  const pay = (key, share, bagian, keterangan) => {
    if (aw[key] <= 0) throw new Error("Invariant gagal: penerima tidak tersedia: " + key);
    allRows.set(key, makeRow(key, share, bagian, keterangan));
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

  if (aw.saudara_seibu > 0) {
    part("saudara_seibu", 1, aw.saudara_seibu === 1 ? 6 : 3,
      "Bagian kolektif saudara seibu, dibagi rata tanpa membedakan jenis kelamin.");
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
    ashabah = [{ key: male, weight: 2n * BigInt(aw[male]) }];
    if (aw[female] > 0) {
      ashabah.push({ key: female, weight: BigInt(aw[female]) });
      jenisAshabah = "Sisa (Ashabah 2:1)";
    }
  };
  const single = (key, label = "Sisa (Ashabah)") => {
    ashabah = [{ key, weight: 1n }];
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
  const musytarakahPattern = aw.suami > 0 && aw.saudara_seibu >= 2 &&
    aw.saudara_kandung_laki > 0 && !hasDescendant && !parentKey;
  if (musytarakahPattern && aw.ibu === 0 && grandmaCount > 0) {
    return unsupported("Pola Musytarakah dengan nenek membutuhkan keputusan acuan fikih tambahan.");
  }

  if (musytarakahPattern && aw.ibu > 0) {
    const keys = ["saudara_seibu", "saudara_kandung_laki", "saudara_kandung_perempuan"];
    const count = keys.reduce((sum, key) => sum + BigInt(aw[key]), 0n);
    for (const key of keys) {
      if (aw[key] > 0) {
        pay(key, frac(BigInt(aw[key]), 3n * count),
          "Bagian dari 1/3 (Musytarakah)",
          "Bagian 1/3 diterima bersama dan dibagi rata per orang pada kasus Musytarakah sesuai acuan Kemenag.");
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
          old.keterangan += " Menerima sisa harta sebagai ashabah.";
        } else {
          const ket = jenisAshabah.includes("2:1")
            ? "Sisa dibagikan dengan rasio dua banding satu per orang."
            : jenisAshabah.includes("ma'al Ghair")
              ? "Menjadi penerima sisa bersama keturunan perempuan."
              : "Menerima seluruh sisa sebagai ashabah.";
          pay(item.key, share, jenisAshabah, ket);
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
        "TIDAK_ADA_SISA"));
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
      bagian_akhir: fractionText(p.row.share),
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
    disclaimer: DISCLAIMER
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { hitungWarisan, validasiInput };
}
