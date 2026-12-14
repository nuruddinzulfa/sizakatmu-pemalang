export type SubWilayah = 'Sub Timur' | 'Sub Tengah' | 'Sub Selatan';

export type AshnafCategory =
  | 'Fakir'
  | 'Miskin'
  | 'Amil'
  | 'Muallaf'
  | 'Riqab'
  | 'Gharimin'
  | 'Fisabilillah'
  | 'Ibnu Sabil';

export interface DistrictData {
  id: string;
  name: string;
  subWilayah: SubWilayah;
  mustahikCount: number;
  distributedAmount: number; // IDR
  latestProgram: string;
  ashnafBreakdown: Partial<Record<AshnafCategory, number>>;
}

export interface SawCriterion {
  code: 'C1' | 'C2' | 'C3' | 'C4' | 'C5';
  name: string;
  type: 'cost' | 'benefit';
  defaultWeight: number; // percentage 0..100
  description: string;
}

export interface MustahikCandidate {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  subWilayah: SubWilayah;
  village: string;
  ashnaf: AshnafCategory;
  needSummary: string;
  scores: {
    C1: number; // Penghasilan/bln (1-5, Cost: 1 = <500rb, 5 = >2.5jt)
    C2: number; // Jumlah Tanggungan (1-5, Benefit: 1 = 1 org, 5 = >=5 org)
    C3: number; // Kondisi Rumah & Aset (1-5, Cost: 1 = sangat tidak layak, 5 = layak)
    C4: number; // Kelompok Rentan (1-5, Benefit: 1 = tidak ada, 5 = lansia/disabilitas/yatim)
    C5: number; // Urgensi & Riwayat Bantuan (1-5, Benefit: 5 = belum pernah dibantu & mendesak)
  };
  status: 'Siap Disalurkan' | 'Tersalurkan';
  allocatedAmount: number;
  distributedAt?: string;
  handoverNote?: string;
}

export interface ZakatTransaction {
  id: string;
  serialBsz: string;
  muzakkiName: string;
  zakatType: 'Penghasilan' | 'Maal' | 'Perdagangan' | 'Pertanian' | 'Fitrah';
  amount: number;
  paidAt: string;
  paymentChannel: 'DOKU QRIS' | 'DOKU Virtual Account' | 'Expo Simulator';
  distributionStatus: 'Terkumpul' | 'Dialokasikan' | 'Tersalurkan';
  targetDistrict?: string;
  targetAshnaf?: AshnafCategory;
}

export const SAW_CRITERIA: SawCriterion[] = [
  {
    code: 'C1',
    name: 'Penghasilan Bulanan',
    type: 'cost',
    defaultWeight: 30,
    description: 'Skor 1 (< Rp500 ribu) hingga 5 (> Rp2,5 juta). Semakin rendah, prioritas semakin tinggi.',
  },
  {
    code: 'C2',
    name: 'Jumlah Tanggungan',
    type: 'benefit',
    defaultWeight: 20,
    description: 'Skor 1 (1 jiwa) hingga 5 (5 jiwa atau lebih dalam satu kartu keluarga).',
  },
  {
    code: 'C3',
    name: 'Kondisi Rumah & Aset',
    type: 'cost',
    defaultWeight: 20,
    description: 'Skor 1 (lantai tanah/dinding bambu) hingga 5 (permanen layak).',
  },
  {
    code: 'C4',
    name: 'Kelompok Rentan',
    type: 'benefit',
    defaultWeight: 15,
    description: 'Lansia tunggal, penyandang disabilitas, yatim piatu, atau janda kepala keluarga.',
  },
  {
    code: 'C5',
    name: 'Urgensi & Riwayat Bantuan',
    type: 'benefit',
    defaultWeight: 15,
    description: 'Skor 5 untuk calon mustahik yang belum pernah menerima bantuan tahun berjalan.',
  },
];

export const PEMALANG_DISTRICTS: DistrictData[] = [
  // Sub Timur (4 Kecamatan)
  {
    id: 'comal',
    name: 'Comal',
    subWilayah: 'Sub Timur',
    mustahikCount: 38,
    distributedAmount: 42500000,
    latestProgram: 'Santunan Lansia & Modal Usaha Mikro',
    ashnafBreakdown: { Fakir: 12, Miskin: 18, Gharimin: 4, Fisabilillah: 4 },
  },
  {
    id: 'ulujami',
    name: 'Ulujami',
    subWilayah: 'Sub Timur',
    mustahikCount: 42,
    distributedAmount: 46800000,
    latestProgram: 'Zakat Fitrah & Paket Pangan Pesisir',
    ashnafBreakdown: { Fakir: 15, Miskin: 19, Fisabilillah: 5, 'Ibnu Sabil': 3 },
  },
  {
    id: 'ampelgading',
    name: 'Ampelgading',
    subWilayah: 'Sub Timur',
    mustahikCount: 29,
    distributedAmount: 31200000,
    latestProgram: 'Beasiswa Kado Ramadhan Pelajar',
    ashnafBreakdown: { Fakir: 8, Miskin: 14, Fisabilillah: 7 },
  },
  {
    id: 'bodeh',
    name: 'Bodeh',
    subWilayah: 'Sub Timur',
    mustahikCount: 31,
    distributedAmount: 34900000,
    latestProgram: 'Bantuan Sembako & Kesehatan Duafa',
    ashnafBreakdown: { Fakir: 11, Miskin: 15, Gharimin: 3, Muallaf: 2 },
  },

  // Sub Tengah (3 Kecamatan)
  {
    id: 'pemalang',
    name: 'Pemalang',
    subWilayah: 'Sub Tengah',
    mustahikCount: 54,
    distributedAmount: 61400000,
    latestProgram: 'Penyaluran Terpadu 8 Ashnaf Kota',
    ashnafBreakdown: { Fakir: 16, Miskin: 24, Gharimin: 6, Fisabilillah: 5, 'Ibnu Sabil': 3 },
  },
  {
    id: 'taman',
    name: 'Taman',
    subWilayah: 'Sub Tengah',
    mustahikCount: 46,
    distributedAmount: 50200000,
    latestProgram: 'Zakat Produktif Pedagang Kecil',
    ashnafBreakdown: { Fakir: 14, Miskin: 22, Gharimin: 5, Fisabilillah: 5 },
  },
  {
    id: 'petarukan',
    name: 'Petarukan',
    subWilayah: 'Sub Tengah',
    mustahikCount: 39,
    distributedAmount: 43100000,
    latestProgram: 'Santunan Petani & Buruh Tani',
    ashnafBreakdown: { Fakir: 13, Miskin: 19, Fisabilillah: 4, Muallaf: 3 },
  },

  // Sub Selatan (7 Kecamatan)
  {
    id: 'randudongkal',
    name: 'Randudongkal',
    subWilayah: 'Sub Selatan',
    mustahikCount: 41,
    distributedAmount: 45600000,
    latestProgram: 'Kado Ramadhan & Dakwah Pedalaman',
    ashnafBreakdown: { Fakir: 14, Miskin: 18, Fisabilillah: 6, Muallaf: 3 },
  },
  {
    id: 'bantarbolang',
    name: 'Bantarbolang',
    subWilayah: 'Sub Selatan',
    mustahikCount: 35,
    distributedAmount: 38400000,
    latestProgram: 'Bantuan Pangan Keluarga Rentan',
    ashnafBreakdown: { Fakir: 13, Miskin: 16, Gharimin: 3, Fisabilillah: 3 },
  },
  {
    id: 'moga',
    name: 'Moga',
    subWilayah: 'Sub Selatan',
    mustahikCount: 33,
    distributedAmount: 36700000,
    latestProgram: 'Beasiswa Santri & Duafa Lereng Slamet',
    ashnafBreakdown: { Fakir: 10, Miskin: 15, Fisabilillah: 8 },
  },
  {
    id: 'belik',
    name: 'Belik',
    subWilayah: 'Sub Selatan',
    mustahikCount: 37,
    distributedAmount: 41000000,
    latestProgram: 'Santunan Lansia & Bedah Rumah Ringan',
    ashnafBreakdown: { Fakir: 15, Miskin: 17, Gharimin: 2, Fisabilillah: 3 },
  },
  {
    id: 'watukumpul',
    name: 'Watukumpul',
    subWilayah: 'Sub Selatan',
    mustahikCount: 44,
    distributedAmount: 48900000,
    latestProgram: 'Penyaluran Zakat Fitrah & Sembako',
    ashnafBreakdown: { Fakir: 18, Miskin: 20, Fisabilillah: 4, Muallaf: 2 },
  },
  {
    id: 'pulosari',
    name: 'Pulosari',
    subWilayah: 'Sub Selatan',
    mustahikCount: 32,
    distributedAmount: 35500000,
    latestProgram: 'Paket Pangan & Penghangat Lansia',
    ashnafBreakdown: { Fakir: 12, Miskin: 15, Fisabilillah: 5 },
  },
  {
    id: 'warungpring',
    name: 'Warungpring',
    subWilayah: 'Sub Selatan',
    mustahikCount: 28,
    distributedAmount: 29800000,
    latestProgram: 'Zakat Produktif & Santunan Yatim',
    ashnafBreakdown: { Fakir: 9, Miskin: 14, Fisabilillah: 5 },
  },
];

export const INITIAL_MUSTAHIKS: MustahikCandidate[] = [
  {
    id: 'MST-001',
    name: 'Mbah Kartini',
    districtId: 'watukumpul',
    districtName: 'Watukumpul',
    subWilayah: 'Sub Selatan',
    village: 'Desa Cikadu',
    ashnaf: 'Fakir',
    needSummary: 'Lansia 74 tahun tinggal sendiri, butuh pangan rutin & biaya berobat.',
    scores: { C1: 1, C2: 2, C3: 1, C4: 5, C5: 5 },
    status: 'Siap Disalurkan',
    allocatedAmount: 1500000,
  },
  {
    id: 'MST-002',
    name: 'Keluarga Pak Slamet',
    districtId: 'ulujami',
    districtName: 'Ulujami',
    subWilayah: 'Sub Timur',
    village: 'Desa Blendung',
    ashnaf: 'Miskin',
    needSummary: 'Buruh nelayan harian dengan 5 anak sekolah dan rumah terdampak rob.',
    scores: { C1: 2, C2: 5, C3: 2, C4: 4, C5: 5 },
    status: 'Siap Disalurkan',
    allocatedAmount: 2000000,
  },
  {
    id: 'MST-003',
    name: 'Ibu Siti Aminah',
    districtId: 'belik',
    districtName: 'Belik',
    subWilayah: 'Sub Selatan',
    village: 'Desa Gunungjaya',
    ashnaf: 'Fakir',
    needSummary: 'Janda dengan 3 anak yatim, bekerja serabutan di kebun.',
    scores: { C1: 1, C2: 4, C3: 2, C4: 5, C5: 4 },
    status: 'Siap Disalurkan',
    allocatedAmount: 1750000,
  },
  {
    id: 'MST-004',
    name: 'Pak Rudi Hartono',
    districtId: 'taman',
    districtName: 'Taman',
    subWilayah: 'Sub Tengah',
    village: 'Kel. Beji',
    ashnaf: 'Gharimin',
    needSummary: 'Pedagang kecil terdampak musibah, menanggung tunggakan modal usaha.',
    scores: { C1: 2, C2: 4, C3: 3, C4: 3, C5: 4 },
    status: 'Siap Disalurkan',
    allocatedAmount: 1500000,
  },
  {
    id: 'MST-005',
    name: 'Ustadz Ahmad Fauzi',
    districtId: 'moga',
    districtName: 'Moga',
    subWilayah: 'Sub Selatan',
    village: 'Desa Banyumudal',
    ashnaf: 'Fisabilillah',
    needSummary: 'Guru ngaji sukarela di mushola pelosok dengan 4 tanggungan.',
    scores: { C1: 3, C2: 4, C3: 3, C4: 2, C5: 3 },
    status: 'Siap Disalurkan',
    allocatedAmount: 1250000,
  },
  {
    id: 'MST-006',
    name: 'Sdr. Hendra Wijaya',
    districtId: 'pemalang',
    districtName: 'Pemalang',
    subWilayah: 'Sub Tengah',
    village: 'Kel. Kebondalem',
    ashnaf: 'Muallaf',
    needSummary: 'Muallaf baru 8 bulan, sedang merintis usaha jahit rumahan.',
    scores: { C1: 3, C2: 2, C3: 3, C4: 3, C5: 5 },
    status: 'Tersalurkan',
    allocatedAmount: 1500000,
    distributedAt: '10 Des 2026',
    handoverNote: 'Diserahkan paket modal jahit oleh Amil Cabang Pemalang.',
  },
];

export const INITIAL_TRANSACTIONS: ZakatTransaction[] = [
  {
    id: 'TRX-2026-081',
    serialBsz: 'BSZ-PML-2026-0081',
    muzakkiName: 'H. Ahmad Sudrajat',
    zakatType: 'Penghasilan',
    amount: 1250000,
    paidAt: '11 Des 2026, 09:15',
    paymentChannel: 'DOKU QRIS',
    distributionStatus: 'Tersalurkan',
    targetDistrict: 'Pemalang',
    targetAshnaf: 'Muallaf',
  },
  {
    id: 'TRX-2026-082',
    serialBsz: 'BSZ-PML-2026-0082',
    muzakkiName: 'Hj. Nurul Hidayah',
    zakatType: 'Pertanian',
    amount: 1850000,
    paidAt: '11 Des 2026, 13:40',
    paymentChannel: 'DOKU Virtual Account',
    distributionStatus: 'Dialokasikan',
    targetDistrict: 'Watukumpul',
    targetAshnaf: 'Fakir',
  },
  {
    id: 'TRX-2026-083',
    serialBsz: 'BSZ-PML-2026-0083',
    muzakkiName: 'Budi Santoso',
    zakatType: 'Maal',
    amount: 3500000,
    paidAt: '11 Des 2026, 16:20',
    paymentChannel: 'DOKU QRIS',
    distributionStatus: 'Terkumpul',
  },
];
