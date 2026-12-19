"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { hitungWarisan, validasiInput } = require("../faraidhEngine.js");

const input = (aw, harta = 120_000_000, kewajiban = []) => ({
  harta: [{ nama_harta: "Harta uji", nominal: harta }],
  kewajiban,
  ahli_waris: Object.entries(aw).map(([jenis_relasi, jumlah]) => ({ jenis_relasi, jumlah }))
});
const get = (r, key) => r.hasil_pembagian.find(x => x.jenis_relasi === key);

function consistent(r) {
  const rows = r.hasil_pembagian;
  assert.equal(rows.reduce((s, x) => s + x.nominal_total, 0) + r.sisa_tidak_terbagi,
    r.ringkasan_harta.harta_bersih);
  for (const row of rows) {
    assert.ok(Number.isSafeInteger(row.nominal_total) && row.nominal_total >= 0);
    assert.equal(row.rincian_nominal_per_orang.reduce((n, p) => n + p.jumlah_orang, 0), row.jumlah_orang);
    assert.equal(row.rincian_nominal_per_orang.reduce((n, p) => n + p.jumlah_orang * p.nominal, 0), row.nominal_total);
    assert.ok(row.nominal_per_orang_max - row.nominal_per_orang_min <= 1);
    assert.match(row.bagian_akhir, /^\d+\/\d+$/);
  }
}
const cases = [
  ["anak laki-laki tunggal", {anak_laki:1}, "NORMAL", {anak_laki:"1/1"}],
  ["anak perempuan tunggal Radd", {anak_perempuan:1}, "RADD", {anak_perempuan:"1/1"}],
  ["anak 2:1", {anak_laki:1,anak_perempuan:1}, "NORMAL", {anak_laki:"2/3",anak_perempuan:"1/3"}],
  ["dua anak laki-laki, tiga perempuan", {anak_laki:2,anak_perempuan:3}, "NORMAL", {anak_laki:"4/7",anak_perempuan:"3/7"}],
  ["suami bersama anak laki-laki", {suami:1,anak_laki:1}, "NORMAL", {suami:"1/4",anak_laki:"3/4"}],
  ["dua istri bersama anak laki-laki", {istri:2,anak_laki:1}, "NORMAL", {istri:"1/8",anak_laki:"7/8"}],
  ["ibu dan ayah tanpa anak", {ibu:1,ayah:1}, "NORMAL", {ibu:"1/3",ayah:"2/3"}],
  ["ayah bersama anak perempuan", {ayah:1,anak_perempuan:1}, "NORMAL", {ayah:"1/2",anak_perempuan:"1/2"}],
  ["ayah ibu bersama anak laki-laki", {ayah:1,ibu:1,anak_laki:1}, "NORMAL", {ayah:"1/6",ibu:"1/6",anak_laki:"2/3"}],
  ["Umariyatain istri", {istri:1,ayah:1,ibu:1}, "UMARIYATAIN", {istri:"1/4",ibu:"1/4",ayah:"1/2"}],
  ["Umariyatain suami", {suami:1,ayah:1,ibu:1}, "UMARIYATAIN", {suami:"1/2",ibu:"1/6",ayah:"1/3"}],
  ["dua saudara terhalang tetap mengurangi bagian ibu", {istri:1,ayah:1,ibu:1,saudara_kandung_laki:2}, "NORMAL", {istri:"1/4",ibu:"1/6",ayah:"7/12",saudara_kandung_laki:"0/1"}],
  ["dua saudara campuran terhalang ayah", {ayah:1,ibu:1,saudara_seibu:1,saudara_seayah_perempuan:1}, "NORMAL", {ibu:"1/6",ayah:"5/6",saudara_seibu:"0/1",saudara_seayah_perempuan:"0/1"}],
  ["Aul dengan pasangan, ayah ibu dan dua putri", {suami:1,ayah:1,ibu:1,anak_perempuan:2}, "AUL", {suami:"1/5",ibu:"2/15",ayah:"2/15",anak_perempuan:"8/15"}],
  ["Radd tidak untuk istri bila ada nasab", {istri:1,anak_perempuan:1}, "RADD", {istri:"1/8",anak_perempuan:"7/8"}],
  ["Radd ibu dan anak perempuan proporsional", {ibu:1,anak_perempuan:1}, "RADD", {ibu:"1/4",anak_perempuan:"3/4"}],
  ["saudari seayah ashabah bersama putri", {anak_perempuan:1,saudara_seayah_perempuan:1}, "NORMAL", {anak_perempuan:"1/2",saudara_seayah_perempuan:"1/2"}],
  ["saudari kandung memahjub saudara seayah", {anak_perempuan:1,saudara_kandung_perempuan:1,saudara_seayah_laki:1,saudara_seayah_perempuan:1}, "NORMAL", {anak_perempuan:"1/2",saudara_kandung_perempuan:"1/2",saudara_seayah_laki:"0/1",saudara_seayah_perempuan:"0/1"}],
  ["dua saudari kandung memahjub saudari seayah", {saudara_kandung_perempuan:2,saudara_seayah_perempuan:1}, "RADD", {saudara_kandung_perempuan:"1/1",saudara_seayah_perempuan:"0/1"}],
  ["saudari seayah melengkapi saudari kandung", {saudara_kandung_perempuan:1,saudara_seayah_perempuan:1,saudara_seibu:1}, "RADD", {saudara_kandung_perempuan:"3/5",saudara_seayah_perempuan:"1/5",saudara_seibu:"1/5"}],
  ["saudara seayah mengambil sisa bersama saudarinya", {saudara_kandung_perempuan:1,saudara_seayah_laki:1,saudara_seayah_perempuan:1}, "NORMAL", {saudara_kandung_perempuan:"1/2",saudara_seayah_laki:"1/3",saudara_seayah_perempuan:"1/6"}],
  ["saudara seibu terhalang putri", {anak_perempuan:1,saudara_seibu:1}, "RADD", {anak_perempuan:"1/1",saudara_seibu:"0/1"}],
  ["Ashabah tanpa sisa", {suami:1,saudara_kandung_perempuan:1,saudara_seayah_laki:1}, "NORMAL", {suami:"1/2",saudara_kandung_perempuan:"1/2",saudara_seayah_laki:"0/1"}],
  ["Ashabah tanpa sisa pada 'Aul", {suami:1,ibu:1,saudara_kandung_perempuan:2,saudara_seayah_laki:1}, "AUL", {suami:"3/8",ibu:"1/8",saudara_kandung_perempuan:"1/2",saudara_seayah_laki:"0/1"}],
  ["Musytarakah tiga saudara dibagi rata", {suami:1,ibu:1,saudara_seibu:2,saudara_kandung_laki:1}, "MUSYTARAKAH", {suami:"1/2",ibu:"1/6",saudara_seibu:"2/9",saudara_kandung_laki:"1/9"}],
  ["Musytarakah dua kelompok kandung", {suami:1,ibu:1,saudara_seibu:2,saudara_kandung_laki:1,saudara_kandung_perempuan:1}, "MUSYTARAKAH", {suami:"1/2",ibu:"1/6",saudara_seibu:"1/6",saudara_kandung_laki:"1/12",saudara_kandung_perempuan:"1/12"}],
  ["Cucu perempuan bersama putri", {anak_perempuan:1,cucu_perempuan:1,ayah:1}, "NORMAL", {anak_perempuan:"1/2",cucu_perempuan:"1/6",ayah:"1/3"}],
  ["Cucu perempuan terhalang dua putri", {anak_perempuan:2,cucu_perempuan:1}, "RADD", {anak_perempuan:"1/1",cucu_perempuan:"0/1"}],
  ["Cucu campuran bersama dua putri", {anak_perempuan:2,cucu_perempuan:1,cucu_laki:1}, "NORMAL", {anak_perempuan:"2/3",cucu_laki:"2/9",cucu_perempuan:"1/9"}],
  ["anak laki-laki memahjub cucu", {anak_laki:1,cucu_laki:1,cucu_perempuan:1}, "NORMAL", {anak_laki:"1/1",cucu_laki:"0/1",cucu_perempuan:"0/1"}],
  ["kakek terhalang ayah", {kakek:1,ayah:1}, "NORMAL", {ayah:"1/1",kakek:"0/1"}],
  ["kakek dan putra", {kakek:1,anak_laki:1}, "NORMAL", {kakek:"1/6",anak_laki:"5/6"}],
  ["kakek menghalangi saudara seibu", {kakek:1,saudara_seibu:1}, "NORMAL", {kakek:"1/1",saudara_seibu:"0/1"}],
  ["kedua nenek berbagi 1/6", {nenek_dari_ayah:1,nenek_dari_ibu:1,anak_laki:1}, "NORMAL", {nenek_dari_ayah:"1/12",nenek_dari_ibu:"1/12",anak_laki:"5/6"}],
  ["ayah menghalangi nenek paterna, bukan maternal", {ayah:1,nenek_dari_ayah:1,nenek_dari_ibu:1}, "NORMAL", {ayah:"5/6",nenek_dari_ayah:"0/1",nenek_dari_ibu:"1/6"}],
  ["ibu menghalangi semua nenek", {ibu:1,nenek_dari_ayah:1,nenek_dari_ibu:1}, "RADD", {ibu:"1/1",nenek_dari_ayah:"0/1",nenek_dari_ibu:"0/1"}],
  ["nenek format lama tanpa ayah", {nenek:2,anak_laki:1}, "NORMAL", {nenek:"1/6",anak_laki:"5/6"}]
];

for (const [name, aw, kasus, expected] of cases) {
  test(name, () => {
    const r = hitungWarisan(input(aw));
    assert.equal(r.status, "SUCCESS", r.pesan);
    assert.equal(r.kasus, kasus);
    for (const [key, bagian] of Object.entries(expected)) {
      assert.equal(get(r, key)?.bagian_akhir, bagian, key);
    }
    assert.equal(r.hasil_pembagian.length, Object.keys(aw).length);
    consistent(r);
  });
}

test("kasus kakek dan saudara ditolak aman", () => {
  const r = hitungWarisan(input({kakek:1,saudara_kandung_laki:1}));
  assert.equal(r.status,"UNSUPPORTED_CASE");
  assert.equal(r.hasil_pembagian.length,0);
});

test("kasus Akdariyah tidak dihitung tanpa aturan khusus", () => {
  const r = hitungWarisan(input({suami:1,ibu:1,kakek:1,saudara_kandung_perempuan:1}));
  assert.equal(r.status,"UNSUPPORTED_CASE");
});

test("nenek tanpa informasi jalur dan ayah memerlukan klarifikasi", () => {
  assert.equal(hitungWarisan(input({ayah:1,nenek:1})).status,"UNSUPPORTED_CASE");
});

test("pasangan saja: jangan otomatis menentukan sisa", () => {
  const r = hitungWarisan(input({suami:1}));
  assert.equal(r.status,"UNSUPPORTED_CASE");
  assert.equal(r.kasus,"SISA_BELUM_DITENTUKAN");
  assert.equal(get(r,"suami").nominal_total,60_000_000);
  assert.equal(r.sisa_tidak_terbagi,60_000_000);
  consistent(r);
});

test("opsi kebijakan sisa pasangan harus ditentukan oleh backend", () => {
  const base = input({istri:1});
  const bm = hitungWarisan(base,{kebijakanSisaPasangan:"baitul_mal"});
  assert.equal(bm.kasus,"SISA_BAITUL_MAL");
  assert.equal(bm.sisa_tidak_terbagi,90_000_000);
  consistent(bm);
  const radd = hitungWarisan(base,{kebijakanSisaPasangan:"radd_ke_pasangan"});
  assert.equal(radd.kasus,"RADD_PASANGAN");
  assert.equal(get(radd,"istri").nominal_total,120_000_000);
  consistent(radd);
});

test("harta bersih dan batas wasiat", () => {
  const r = hitungWarisan(input({anak_laki:1}, 120_000_000, [
    {jenis_kewajiban:"biaya_pengurusan_jenazah",nominal:6_000_000},
    {jenis_kewajiban:"Utang",nominal:"24000000"},
    {jenis_kewajiban:"wasiat",nominal:30_000_000}
  ]));
  assert.equal(r.status,"SUCCESS");
  assert.equal(r.ringkasan_harta.harta_bersih,60_000_000);
  consistent(r);
});

test("harta habis bukan pembagian negatif", () => {
  const r = hitungWarisan(input({anak_laki:1},100,[{jenis_kewajiban:"utang",nominal:100}]));
  assert.equal(r.status,"VALIDATION_ERROR");
  assert.equal(r.kasus,"HARTA_HABIS");
  assert.equal(r.hasil_pembagian.length,0);
});

for (const [name, badInput] of [
  ["null", null],
  ["harta bukan array", {harta:{length:1},ahli_waris:[]}],
  ["anggota harta null", {harta:[null],ahli_waris:[]}],
  ["Infinity", input({anak_laki:1},"Infinity")],
  ["NaN", input({anak_laki:1},NaN)],
  ["harta pecahan", input({anak_laki:1},100.5)],
  ["harta kosong", input({anak_laki:1},"")],
  ["harta negatif", input({anak_laki:1},-1)],
  ["harta Boolean", input({anak_laki:1},true)],
  ["format ribuan ambigu", input({anak_laki:1},"1.000")],
  ["harta lewat batas safe integer", input({anak_laki:1},Number.MAX_SAFE_INTEGER+1)],
  ["jumlah orang pecahan", input({anak_laki:1.5})],
  ["jumlah orang null", input({anak_laki:null})],
  ["jumlah orang kosong", input({anak_laki:""})],
  ["jumlah orang negatif", input({anak_laki:-1})],
  ["jumlah semua nol", input({anak_laki:0})],
  ["dua suami", input({suami:2})],
  ["suami dan istri sekaligus", input({suami:1,istri:1})],
  ["lima istri", input({istri:5})],
  ["relasi tidak dikenal", input({anak_laki:1,paman:1})],
  ["jenis kewajiban tidak dikenal", input({anak_laki:1},100,[{jenis_kewajiban:"lain",nominal:1}])],
  ["wasiat melebihi sepertiga", input({anak_laki:1},100,[{jenis_kewajiban:"wasiat",nominal:34}])],
  ["wasiat saat harta habis", input({anak_laki:1},100,[{jenis_kewajiban:"utang",nominal:100},{jenis_kewajiban:"wasiat",nominal:1}])],
  ["wasiat kepada ahli waris di luar cakupan", input({anak_laki:1},100,[{jenis_kewajiban:"wasiat",nominal:1,penerima_ahli_waris:true}])],
  ["nenek ganda ambigu", input({nenek:1,nenek_dari_ayah:1})]
]) {
  test("validasi menolak: " + name, () => {
    assert.equal(validasiInput(badInput).isValid, false);
    assert.equal(hitungWarisan(badInput).status,"VALIDATION_ERROR");
  });
}

test("regresi pembulatan Rp3: tidak ada bagian negatif", () => {
  const r = hitungWarisan(input({suami:1,ayah:1,ibu:1,anak_laki:1,anak_perempuan:1},3));
  assert.equal(r.status,"SUCCESS");
  consistent(r);
});

test("pembulatan tiga penerima Rp1 juta: detail individu selalu tepat", () => {
  const r = hitungWarisan(input({anak_laki:3},1_000_000));
  assert.deepEqual(get(r,"anak_laki").rincian_nominal_per_orang,[
    {jumlah_orang:2,nominal:333333},
    {jumlah_orang:1,nominal:333334}
  ]);
  consistent(r);
});

test("rupiah di batas safe integer tetap tepat dan dapat di-JSON-kan", () => {
  const r = hitungWarisan(input({anak_laki:2,anak_perempuan:3},Number.MAX_SAFE_INTEGER));
  consistent(r);
  assert.doesNotThrow(() => JSON.stringify(r));
});

test("uji properti: alokasi selalu konsisten untuk kombinasi sintetis", () => {
  const keys = ["suami","istri","ayah","ibu","kakek","nenek_dari_ayah","nenek_dari_ibu",
    "anak_laki","anak_perempuan","cucu_laki","cucu_perempuan","saudara_seibu",
    "saudara_kandung_laki","saudara_kandung_perempuan","saudara_seayah_laki","saudara_seayah_perempuan"];
  // Seed tetap agar hasil dapat direproduksi; ini tes invariant, bukan
  // verifikasi referensi faraidh atas seluruh kombinasi.
  let seed = 17;
  const rng = () => (seed = (1664525 * seed + 1013904223) >>> 0);
  let successes = 0;
  for (let iteration = 0; iteration < 2500; iteration++) {
    const aw = {};
    for (const key of keys) {
      const bits = (rng() >>> 16) % 4;
      const n = bits === 0 ? 1 : bits === 1 && !["suami","ayah","ibu","kakek","nenek_dari_ayah","nenek_dari_ibu"].includes(key) ? 2 : 0;
      if (n) aw[key] = n;
    }
    if (aw.suami && aw.istri) delete aw.istri;
    if (!Object.keys(aw).length) aw.anak_laki=1;
    const amount = 1 + rng() % 10_000;
    const r = hitungWarisan(input(aw,amount));
    if (r.status === "SUCCESS") {
      successes++;
      consistent(r);
      assert.equal(r.hasil_pembagian.length,Object.keys(aw).length);
    } else {
      assert.equal(r.status,"UNSUPPORTED_CASE",JSON.stringify({aw,r}));
      assert.ok(["DI_LUAR_CAKUPAN","SISA_BELUM_DITENTUKAN"].includes(r.kasus));
      assert.ok(!r.pesan.includes("belum dapat diklasifikasikan"),JSON.stringify({aw,r}));
    }
  }
  assert.ok(successes > 1000);
});

// =========================== REGRESI UI/UX V2 ===========================
const { getDaftarRelasi } = require("../faraidhEngine.js");
const collateralKeys = [
  "anak_saudara_kandung_laki", "anak_saudara_seayah_laki",
  "paman_kandung", "paman_seayah", "anak_paman_kandung_laki", "anak_paman_seayah_laki"
];
test("katalog UI/UX berisi 25 pilihan, 23 tersedia dalam cakupan, dua nonaktif", () => {
  const list = getDaftarRelasi();
  assert.equal(list.length,25);
  assert.equal(new Set(list.map(v=>v.jenis_relasi)).size,25);
  assert.equal(list.filter(v=>v.didukung).length,23);
  assert.deepEqual(list.filter(v=>!v.didukung).map(v=>v.jenis_relasi),["mutiq","mutiqah"]);
  assert.equal(list.find(v=>v.jenis_relasi==="suami").khusus_pewaris,"perempuan");
});
for (const key of collateralKeys) {
  test("ashabah tambahan dapat menerima seluruh harta: " + key, () => {
    const r=hitungWarisan(input({[key]:2}));
    assert.equal(r.status,"SUCCESS",r.pesan);
    assert.equal(get(r,key).bagian_akhir,"1/1");
    assert.equal(get(r,key).bagian_per_orang,"1/2");
    assert.equal(get(r,key).nominal_per_orang,60_000_000);
    assert.equal(get(r,key).jenis_bagian,"ASHABAH_BI_NAFSI");
    consistent(r);
  });
}
for (let i=0; i<collateralKeys.length; i++) {
  for (let j=i+1;j<collateralKeys.length;j++) {
    const [near,far]=[collateralKeys[i],collateralKeys[j]];
    test("prioritas ashabah " + near + " menghalangi " + far, () => {
      const r=hitungWarisan(input({[near]:1,[far]:1}));
      assert.equal(r.status,"SUCCESS",r.pesan);
      assert.equal(get(r,near).nominal_total,120_000_000);
      assert.equal(get(r,far).nominal_total,0);
      assert.equal(get(r,far).status_ahli_waris,"MAHJUB");
      consistent(r);
    });
  }
}
const extensionCases=[
  ["ayah memahjub paman",{ayah:1,paman_kandung:1},{ayah:"1/1",paman_kandung:"0/1"}],
  ["kakek memahjub keponakan",{kakek:1,anak_saudara_kandung_laki:1},{kakek:"1/1",anak_saudara_kandung_laki:"0/1"}],
  ["anak laki-laki memahjub sepupu",{anak_laki:1,anak_paman_seayah_laki:1},{anak_laki:"1/1",anak_paman_seayah_laki:"0/1"}],
  ["cucu laki-laki memahjub paman",{cucu_laki:1,paman_seayah:1},{cucu_laki:"1/1",paman_seayah:"0/1"}],
  ["saudara laki-laki seayah memahjub keponakan kandung",{saudara_seayah_laki:1,anak_saudara_kandung_laki:1},{saudara_seayah_laki:"1/1",anak_saudara_kandung_laki:"0/1"}],
  ["saudari kandung bagian tetap tidak memahjub paman",{saudara_kandung_perempuan:1,paman_kandung:1},{saudara_kandung_perempuan:"1/2",paman_kandung:"1/2"}],
  ["saudari seayah bagian tetap tidak memahjub keponakan",{saudara_seayah_perempuan:1,anak_saudara_kandung_laki:1},{saudara_seayah_perempuan:"1/2",anak_saudara_kandung_laki:"1/2"}],
  ["saudari kandung ashabah menghalangi paman",{anak_perempuan:1,saudara_kandung_perempuan:1,paman_kandung:1},{anak_perempuan:"1/2",saudara_kandung_perempuan:"1/2",paman_kandung:"0/1"}],
  ["saudari seayah ashabah menghalangi keponakan",{anak_perempuan:1,saudara_seayah_perempuan:1,anak_saudara_kandung_laki:1},{anak_perempuan:"1/2",saudara_seayah_perempuan:"1/2",anak_saudara_kandung_laki:"0/1"}],
  ["anak perempuan bersama paman",{anak_perempuan:1,paman_seayah:2},{anak_perempuan:"1/2",paman_seayah:"1/2"}],
  ["suami dan dua putri bersama keponakan: Aul",{suami:1,anak_perempuan:2,ibu:1,anak_saudara_kandung_laki:1},{suami:"3/13",anak_perempuan:"8/13",ibu:"2/13",anak_saudara_kandung_laki:"0/1"}],
  ["suami saudari kandung tanpa sisa bagi paman",{suami:1,saudara_kandung_perempuan:1,paman_kandung:1},{suami:"1/2",saudara_kandung_perempuan:"1/2",paman_kandung:"0/1"}],
  ["dua saudara laki-laki seibu, satu perempuan seibu, dan paman",{saudara_seibu_laki:2,saudara_seibu_perempuan:1,paman_kandung:1},{saudara_seibu_laki:"2/9",saudara_seibu_perempuan:"1/9",paman_kandung:"2/3"}],
  ["dua saudara seibu terhalang ayah mengurangi bagian ibu",{ayah:1,ibu:1,saudara_seibu_laki:1,saudara_seibu_perempuan:1},{ayah:"5/6",ibu:"1/6",saudara_seibu_laki:"0/1",saudara_seibu_perempuan:"0/1"}],
  ["Musytarakah dengan saudara seibu terperinci",{suami:1,ibu:1,saudara_seibu_laki:1,saudara_seibu_perempuan:1,saudara_kandung_laki:1},{suami:"1/2",ibu:"1/6",saudara_seibu_laki:"1/9",saudara_seibu_perempuan:"1/9",saudara_kandung_laki:"1/9"}]
];
for (const [label,aw,shares] of extensionCases) {
  test(label,()=>{
    const r=hitungWarisan(input(aw));
    assert.equal(r.status,"SUCCESS",r.pesan);
    for(const [key,share] of Object.entries(shares)) assert.equal(get(r,key)?.bagian_akhir,share,key);
    consistent(r);
    assert.equal(r.hasil_pembagian.length,Object.keys(aw).length);
    if (label.includes("tanpa sisa")) assert.equal(get(r,"paman_kandung").status_ahli_waris,"TIDAK_ADA_SISA");
  });
}
test("mutiq dan mutiqah dikenali, tetapi tidak dihitung",()=>{
  for(const key of ["mutiq","mutiqah"]) {
    const r=hitungWarisan(input({[key]:1}));
    assert.equal(r.status,"UNSUPPORTED_CASE");
    assert.equal(r.hasil_pembagian.length,0);
  }
});
test("pencegahan pencatatan ganda saudara seibu lama dan baru",()=>{
  const r=hitungWarisan(input({saudara_seibu:1,saudara_seibu_laki:1}));
  assert.equal(r.status,"VALIDATION_ERROR");
});
test("gender pewaris sesuai dengan pilihan pasangan",()=>{
  const ok=hitungWarisan({...input({istri:1,anak_laki:1}),pewaris:{jenis_kelamin:"laki-laki"}});
  assert.equal(ok.status,"SUCCESS");
  const a=hitungWarisan({...input({suami:1}),pewaris:{jenis_kelamin:"laki-laki"}});
  const b=hitungWarisan({...input({istri:1}),pewaris:{jenis_kelamin:"perempuan"}});
  const c=hitungWarisan({...input({anak_laki:1}),pewaris:{jenis_kelamin:"lain"}});
  for(const r of [a,b,c]) assert.equal(r.status,"VALIDATION_ERROR");
});
test("angka pada desain hasil dan laporan UI/UX cocok dengan engine",()=>{
  const data={
    pewaris:{jenis_kelamin:"laki-laki"},
    harta:[{nama_harta:"Properti dan Tanah",nominal:1_300_000_000},
      {nama_harta:"Tabungan",nominal:310_000_000},{nama_harta:"Aset lain",nominal:150_000_000}],
    kewajiban:[{jenis_kewajiban:"biaya jenazah",nominal:20_000_000},
      {jenis_kewajiban:"utang",nominal:100_000_000},{jenis_kewajiban:"wasiat",nominal:200_000_000}],
    ahli_waris:[{jenis_relasi:"istri",jumlah:1},{jenis_relasi:"ibu",jumlah:1},
      {jenis_relasi:"anak_laki",jumlah:2},{jenis_relasi:"anak_perempuan",jumlah:1}]
  };
  const r=hitungWarisan(data);
  assert.equal(r.status,"SUCCESS");
  assert.equal(r.ringkasan_harta.total_harta,1_760_000_000);
  assert.equal(r.ringkasan_harta.batas_wasiat,546_666_666);
  assert.equal(r.ringkasan_harta.harta_bersih,1_440_000_000);
  assert.equal(r.ringkasan_pembagian.jumlah_ahli_waris_berhak,5);
  assert.equal(r.ringkasan_pembagian.terbagi_penuh,true);
  assert.equal(r.ringkasan_pembagian.persentase_terbagi,100);
  for(const [k,g,p,n,j] of [
    ["istri","1/8","1/8",180_000_000,"FURUDH"],
    ["ibu","1/6","1/6",240_000_000,"FURUDH"],
    ["anak_laki","17/30","17/60",408_000_000,"ASHABAH_BI_NAFSI"],
    ["anak_perempuan","17/120","17/120",204_000_000,"ASHABAH_BIL_GHAIR"]
  ]){
    const row=get(r,k);
    assert.equal(row.bagian_akhir,g);
    assert.equal(row.bagian_per_orang,p);
    assert.equal(row.nominal_per_orang,n);
    assert.equal(row.jenis_bagian,j);
    assert.ok(row.referensi_aturan.length>0);
  }
  consistent(r);
  assert.doesNotThrow(()=>JSON.stringify(r));
});
test("jumlah penerima dan mahjub berbeda dari jumlah orang yang dipilih",()=>{
  const r=hitungWarisan(input({istri:1,ayah:1,kakek:1,anak_laki:2,saudara_kandung_laki:2}));
  assert.equal(r.ringkasan_pembagian.jumlah_ahli_waris_dipilih,7);
  assert.equal(r.ringkasan_pembagian.jumlah_ahli_waris_berhak,4);
  assert.equal(r.ringkasan_pembagian.jumlah_mahjub,3);
});
test("pasangan saja tidak diberi label terbagi penuh tanpa kebijakan",()=>{
  const r=hitungWarisan(input({istri:1}));
  assert.equal(r.status,"UNSUPPORTED_CASE");
  assert.equal(r.ringkasan_pembagian.terbagi_penuh,false);
  assert.equal(r.ringkasan_pembagian.jumlah_ahli_waris_berhak,null);
  assert.equal(r.ringkasan_pembagian.persentase_terbagi,25);
});
test("pemanggilan engine dalam browser klasik tanpa CommonJS",()=>{
  const vm=require("node:vm");
  const fs=require("node:fs");
  const ctx=vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve("../faraidhEngine.js"),"utf8"),ctx);
  assert.equal(vm.runInContext("typeof hitungWarisan",ctx),"function");
  assert.equal(vm.runInContext("getDaftarRelasi().length",ctx),25);
});
test("uji invariant 3000 kombinasi cakupan UI yang diperluas",()=>{
  const keys=getDaftarRelasi().filter(x=>x.didukung);
  let seed=2026;
  const rng=()=> (seed=(1664525*seed+1013904223)>>>0);
  let success=0;
  for(let i=0;i<3000;i++){
    const aw={};
    for(const option of keys){
      const value=(rng()>>>16)%7;
      if(value===1||value===2) aw[option.jenis_relasi]=option.maksimal===1?1:value;
    }
    if(aw.suami&&aw.istri) delete aw.istri;
    if(!Object.keys(aw).length) aw.anak_laki=1;
    const r=hitungWarisan(input(aw,1+rng()%100000));
    if(r.status==="SUCCESS"){
      success++;
      consistent(r);
      assert.equal(r.hasil_pembagian.length,Object.keys(aw).length);
      assert.ok(Math.abs(r.hasil_pembagian.reduce((sum,p)=>sum+p.persentase_total,0)+
        (r.ringkasan_pembagian.terbagi_penuh?0:100-r.ringkasan_pembagian.persentase_terbagi)-100)<0.2);
    }else{
      assert.equal(r.status,"UNSUPPORTED_CASE",JSON.stringify({aw,r}));
      assert.ok(!r.pesan.includes("belum dapat diklasifikasikan"),JSON.stringify({aw,r}));
    }
  }
  assert.ok(success>2000);
});
