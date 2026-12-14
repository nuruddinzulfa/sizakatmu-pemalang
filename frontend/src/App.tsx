import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { SubtleShaderCanvas } from './components/SubtleShaderCanvas';
import { backendApi } from './lib/api';

interface DistrictItem {
  id: string;
  name: string;
  subRegion: 'Timur' | 'Tengah' | 'Selatan';
  mustahikCount: number;
  disbursedAmount: number;
  muzakkiCount: number;
  allocationShare: number;
  priorityStar: boolean;
  leadProgram: string;
  ashnafBreakdown: string;
}

interface MustahikItem {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  ashnaf: string;
  c1_income: number;
  c2_dependents: number;
  c3_house: number;
  c4_vulnerable: number;
  c5_urgency: number;
  recommendedGrant: number;
  status: 'Siap Salur' | 'Tersalurkan';
  disbursedNote: string;
}

interface DistributionMoment {
  code: string;
  ashnaf: string;
  region: string;
  amount: string;
  title: string;
  description: string;
  image: string;
  fallbackBg: string;
  targetSubRegion: 'Timur' | 'Tengah' | 'Selatan';
  beneficiariesCount: string;
  fieldNote: string;
}

interface BszRecord {
  serial: string;
  muzakkiName: string;
  district: string;
  zakatType: string;
  amount: number;
  paymentMethod: string;
  date: string;
  status: 'Terkumpul' | 'Tersalurkan';
  allocatedTo: string;
}

const INITIAL_DISTRICTS: DistrictItem[] = [
  {
    id: 'comal',
    name: 'Comal',
    subRegion: 'Timur',
    mustahikCount: 168,
    disbursedAmount: 42500000,
    muzakkiCount: 142,
    allocationShare: 88,
    priorityStar: true,
    leadProgram: 'Santunan Lansia & Pemberdayaan UMKM Pasar Comal',
    ashnafBreakdown: 'Fakir 54 · Miskin 78 · Gharimin 21 · Fisabilillah 15',
  },
  {
    id: 'ulujami',
    name: 'Ulujami',
    subRegion: 'Timur',
    mustahikCount: 154,
    disbursedAmount: 38900000,
    muzakkiCount: 118,
    allocationShare: 85,
    priorityStar: true,
    leadProgram: 'Ketahanan Pangan Pesisir & Bantuan Keluarga Nelayan',
    ashnafBreakdown: 'Fakir 61 · Miskin 69 · Ibnu Sabil 14 · Fisabilillah 10',
  },
  {
    id: 'ampelgading',
    name: 'Ampelgading',
    subRegion: 'Timur',
    mustahikCount: 119,
    disbursedAmount: 29400000,
    muzakkiCount: 96,
    allocationShare: 74,
    priorityStar: false,
    leadProgram: 'Zakat Pertanian Gabah & Beasiswa Sang Surya',
    ashnafBreakdown: 'Fakir 38 · Miskin 59 · Muallaf 6 · Fisabilillah 16',
  },
  {
    id: 'bodeh',
    name: 'Bodeh',
    subRegion: 'Timur',
    mustahikCount: 126,
    disbursedAmount: 31200000,
    muzakkiCount: 84,
    allocationShare: 79,
    priorityStar: false,
    leadProgram: 'Bedah Rumah Layak Huni & Sembako Keluarga Prasejahtera',
    ashnafBreakdown: 'Fakir 47 · Miskin 62 · Gharimin 9 · Fisabilillah 8',
  },
  {
    id: 'pemalang',
    name: 'Pemalang',
    subRegion: 'Tengah',
    mustahikCount: 214,
    disbursedAmount: 56800000,
    muzakkiCount: 310,
    allocationShare: 94,
    priorityStar: true,
    leadProgram: 'Klinik Layanan Kesehatan Mustahik & Muallaf Center',
    ashnafBreakdown: 'Fakir 68 · Miskin 94 · Muallaf 18 · Gharimin 34',
  },
  {
    id: 'taman',
    name: 'Taman',
    subRegion: 'Tengah',
    mustahikCount: 189,
    disbursedAmount: 47200000,
    muzakkiCount: 245,
    allocationShare: 86,
    priorityStar: false,
    leadProgram: 'Bantuan Modal Gerobak Usaha & Santunan Yatim',
    ashnafBreakdown: 'Fakir 59 · Miskin 88 · Gharimin 24 · Fisabilillah 18',
  },
  {
    id: 'petarukan',
    name: 'Petarukan',
    subRegion: 'Tengah',
    mustahikCount: 162,
    disbursedAmount: 39600000,
    muzakkiCount: 176,
    allocationShare: 81,
    priorityStar: false,
    leadProgram: 'Distribusi Beras Fitrah Pantura & Bantuan Difabel',
    ashnafBreakdown: 'Fakir 52 · Miskin 79 · Riqab/Advokasi 11 · Fisabilillah 20',
  },
  {
    id: 'randudongkal',
    name: 'Randudongkal',
    subRegion: 'Selatan',
    mustahikCount: 175,
    disbursedAmount: 44100000,
    muzakkiCount: 164,
    allocationShare: 89,
    priorityStar: true,
    leadProgram: 'Hub Logistik Selatan & Pemberdayaan Petani Tadah Hujan',
    ashnafBreakdown: 'Fakir 62 · Miskin 81 · Gharimin 17 · Fisabilillah 15',
  },
  {
    id: 'belik',
    name: 'Belik',
    subRegion: 'Selatan',
    mustahikCount: 184,
    disbursedAmount: 46500000,
    muzakkiCount: 92,
    allocationShare: 92,
    priorityStar: true,
    leadProgram: 'Kado Ramadhan Pelosok Lereng Slamet & Air Bersih',
    ashnafBreakdown: 'Fakir 74 · Miskin 85 · Ibnu Sabil 12 · Fisabilillah 13',
  },
  {
    id: 'watukumpul',
    name: 'Watukumpul',
    subRegion: 'Selatan',
    mustahikCount: 158,
    disbursedAmount: 40800000,
    muzakkiCount: 74,
    allocationShare: 90,
    priorityStar: true,
    leadProgram: 'Beasiswa Pelajar Daerah Terpencil & Paket Gizi Lansia',
    ashnafBreakdown: 'Fakir 66 · Miskin 71 · Ibnu Sabil 9 · Fisabilillah 12',
  },
  {
    id: 'pulosari',
    name: 'Pulosari',
    subRegion: 'Selatan',
    mustahikCount: 132,
    disbursedAmount: 33400000,
    muzakkiCount: 81,
    allocationShare: 82,
    priorityStar: false,
    leadProgram: 'Tanggap Darurat Bencana & Ketahanan Pangan Pegunungan',
    ashnafBreakdown: 'Fakir 49 · Miskin 64 · Ibnu Sabil 8 · Fisabilillah 11',
  },
  {
    id: 'moga',
    name: 'Moga',
    subRegion: 'Selatan',
    mustahikCount: 139,
    disbursedAmount: 34900000,
    muzakkiCount: 112,
    allocationShare: 80,
    priorityStar: false,
    leadProgram: 'Penguatan Guru Ngaji Pelosok & Modal Tani Sayur',
    ashnafBreakdown: 'Fakir 44 · Miskin 67 · Fisabilillah 19 · Gharimin 9',
  },
  {
    id: 'bantarbolang',
    name: 'Bantarbolang',
    subRegion: 'Selatan',
    mustahikCount: 146,
    disbursedAmount: 36200000,
    muzakkiCount: 89,
    allocationShare: 83,
    priorityStar: false,
    leadProgram: 'Santunan Keluarga Prasejahtera & Layanan Ambulans Gratis',
    ashnafBreakdown: 'Fakir 53 · Miskin 72 · Gharimin 11 · Fisabilillah 10',
  },
  {
    id: 'warungpring',
    name: 'Warungpring',
    subRegion: 'Selatan',
    mustahikCount: 108,
    disbursedAmount: 26800000,
    muzakkiCount: 76,
    allocationShare: 72,
    priorityStar: false,
    leadProgram: 'Bantuan Alat Usaha Mikro & Paket Sembako Lansia',
    ashnafBreakdown: 'Fakir 36 · Miskin 54 · Gharimin 8 · Fisabilillah 10',
  },
];

const INITIAL_MUSTAHIK: MustahikItem[] = [
  {
    id: 'MST-001',
    name: 'Mbah Karsinah (74 th)',
    districtId: 'belik',
    districtName: 'Belik',
    ashnaf: 'Fakir',
    c1_income: 350000,
    c2_dependents: 3,
    c3_house: 1,
    c4_vulnerable: 5,
    c5_urgency: 5,
    recommendedGrant: 1500000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-002',
    name: 'Bapak Slamet Riyadi',
    districtId: 'ulujami',
    districtName: 'Ulujami',
    ashnaf: 'Miskin',
    c1_income: 650000,
    c2_dependents: 5,
    c3_house: 2,
    c4_vulnerable: 4,
    c5_urgency: 5,
    recommendedGrant: 1350000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-003',
    name: 'Ibu Siti Aminah',
    districtId: 'watukumpul',
    districtName: 'Watukumpul',
    ashnaf: 'Fakir',
    c1_income: 420000,
    c2_dependents: 4,
    c3_house: 2,
    c4_vulnerable: 4,
    c5_urgency: 4,
    recommendedGrant: 1400000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-004',
    name: 'Sdr. Hendra Wijaya',
    districtId: 'pemalang',
    districtName: 'Pemalang',
    ashnaf: 'Muallaf',
    c1_income: 850000,
    c2_dependents: 3,
    c3_house: 3,
    c4_vulnerable: 3,
    c5_urgency: 4,
    recommendedGrant: 1200000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-005',
    name: 'Ibu Rumiyati',
    districtId: 'comal',
    districtName: 'Comal',
    ashnaf: 'Gharimin',
    c1_income: 950000,
    c2_dependents: 4,
    c3_house: 3,
    c4_vulnerable: 3,
    c5_urgency: 4,
    recommendedGrant: 1250000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-006',
    name: 'Ustadz Ahmad Fauzi',
    districtId: 'moga',
    districtName: 'Moga',
    ashnaf: 'Fisabilillah',
    c1_income: 1100000,
    c2_dependents: 4,
    c3_house: 3,
    c4_vulnerable: 2,
    c5_urgency: 3,
    recommendedGrant: 1000000,
    status: 'Siap Salur',
    disbursedNote: '',
  },
  {
    id: 'MST-007',
    name: 'Ananda Fajar Pratama',
    districtId: 'pulosari',
    districtName: 'Pulosari',
    ashnaf: 'Ibnu Sabil',
    c1_income: 750000,
    c2_dependents: 2,
    c3_house: 3,
    c4_vulnerable: 3,
    c5_urgency: 4,
    recommendedGrant: 950000,
    status: 'Tersalurkan',
    disbursedNote: 'Bantuan biaya pendidikan & transportasi santri pelosok.',
  },
  {
    id: 'MST-008',
    name: 'Sdr. Darto (Advokasi Pekerja)',
    districtId: 'petarukan',
    districtName: 'Petarukan',
    ashnaf: 'Riqab',
    c1_income: 700000,
    c2_dependents: 3,
    c3_house: 2,
    c4_vulnerable: 3,
    c5_urgency: 3,
    recommendedGrant: 1100000,
    status: 'Tersalurkan',
    disbursedNote: 'Pembebasan tanggungan kerja & modal usaha mandiri.',
  },
];

const DISTRIBUTION_MOMENTS: DistributionMoment[] = [
  {
    code: '01',
    ashnaf: 'Fakir & Miskin',
    region: 'Ulujami · Comal',
    amount: 'Rp 81,4 Jt',
    title: 'Zakat Fitrah & Beras Lokal Pantura.',
    description:
      'Penyerahan 4,2 ton beras panen petani Pemalang langsung ke keluarga pesisir utara sebelum takbir berkumandang.',
    image: '/assets/images/lazismu-zakat-fitrah.jpg',
    fallbackBg: '#241A14',
    targetSubRegion: 'Timur',
    beneficiariesCount: '322 Keluarga Penerima',
    fieldNote:
      'Penyaluran dilakukan langsung oleh tim relawan Lazismu bersama Kantor Layanan Comal dan Ulujami dengan sistem verifikasi kupon digital.',
  },
  {
    code: '02',
    ashnaf: 'Lansia & Yatim',
    region: 'Belik · Watukumpul',
    amount: 'Rp 87,3 Jt',
    title: 'Kado Ramadhan Pelosok Lereng Slamet.',
    description:
      'Tim amil menembus jalur perbukitan selatan mengantar paket pangan bergizi dan santunan tunai bagi lansia serta penghafal Al-Quran.',
    image: '/assets/images/lazismu-kado-ramadhan.jpg',
    fallbackBg: '#232018',
    targetSubRegion: 'Selatan',
    beneficiariesCount: '342 Jiwa Lansia & Yatim',
    fieldNote:
      'Prioritas penerima ditentukan melalui pemeringkatan SPK SAW dengan bobot tinggi pada indikator kelompok rentan (C4) dan urgensi pangan (C5).',
  },
  {
    code: '03',
    ashnaf: 'Gharimin & Muallaf',
    region: 'Pemalang · Taman',
    amount: 'Rp 104,0 Jt',
    title: 'Modal Usaha Mikro & Pembinaan Muallaf.',
    description:
      'Pemulihan ekonomi pedagang kecil serta penyerahan program pembinaan keluarga muallaf di pusat kota.',
    image: '/assets/images/lazismu-penyerahan-program.jpg',
    fallbackBg: '#241A14',
    targetSubRegion: 'Tengah',
    beneficiariesCount: '185 Pelaku Usaha & Muallaf',
    fieldNote:
      'Bantuan bergulir tanpa bunga disertai pendampingan pembukuan sederhana serta pembinaan keislaman rutin di Muallaf Center Pemalang.',
  },
  {
    code: '04',
    ashnaf: 'Fisabilillah · Ibnu Sabil',
    region: 'Randudongkal · Moga',
    amount: 'Rp 79,0 Jt',
    title: 'Distribusi Pangan Warga & Qurban.',
    description:
      'Dukungan ketahanan pangan masyarakat desa dan penguatan program dakwah pedesaan di wilayah selatan.',
    image: '/assets/images/lazismu-qurban.jpg',
    fallbackBg: '#241A14',
    targetSubRegion: 'Selatan',
    beneficiariesCount: '214 Keluarga & Pengajar TPQ',
    fieldNote:
      'Disalurkan berkala bersama amil lapangan dan kader ranting di wilayah selatan Kabupaten Pemalang.',
  },
];

const INITIAL_BSZ_RECORDS: BszRecord[] = [
  {
    serial: 'BSZ-PML-2026-00142',
    muzakkiName: 'H. Budi Santoso, S.T.',
    district: 'Pemalang',
    zakatType: 'Zakat Profesi',
    amount: 450000,
    paymentMethod: 'QRIS Lazismu Pemalang',
    date: '11 Des 2026 · 08:15 WIB',
    status: 'Tersalurkan',
    allocatedTo: 'Mbah Karsinah (Kec. Belik, Ashnaf Fakir)',
  },
  {
    serial: 'BSZ-PML-2026-00143',
    muzakkiName: 'dr. Ratna Kusumawardhani',
    district: 'Taman',
    zakatType: 'Zakat Maal',
    amount: 3750000,
    paymentMethod: 'BSI Virtual Account',
    date: '11 Des 2026 · 14:40 WIB',
    status: 'Terkumpul',
    allocatedTo: 'Menunggu batch penyaluran Sub Selatan',
  },
];

const formatRupiah = (val: number): string => {
  const num = Math.round(Number(val) || 0);
  return 'Rp ' + num.toLocaleString('id-ID');
};

const formatNumber = (val: number): string => {
  return (Number(val) || 0).toLocaleString('id-ID');
};

const usePrefersReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
};

const SmoothNumber: React.FC<{
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
}> = ({ value, formatter = formatNumber, duration = 420 }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      previousRef.current = value;
      return;
    }

    const startVal = previousRef.current;
    const endVal = value;
    if (startVal === endVal) return;

    let rafId: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = endVal;
        setDisplayValue(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, duration, reducedMotion]);

  return <>{formatter(displayValue)}</>;
};

const useInViewOnce = (
  threshold = 0.08,
  rootMargin = '0px 0px -30px 0px'
): [React.RefObject<HTMLDivElement | null>, boolean] => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, threshold, rootMargin]);

  return [ref, inView];
};

// Ikon Garis (dipakai hanya saat memberi petunjuk arah atau aksi nyata)
const IconArrowRight = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" />
  </svg>
);

const IconArrowUp = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M10 16.5v-13M4.5 9L10 3.5 15.5 9" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 10.5l4 4 8-9" />
  </svg>
);

const IconClose = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
);

const IconMenu = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 7h14M3 13h14" />
  </svg>
);

const IconChevronDown = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 7.5l5 5 5-5" />
  </svg>
);

const IconCopy = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="7" y="7" width="9" height="9" rx="2" />
    <path d="M4 13V5a1 1 0 011-1h8" />
  </svg>
);

const LazismuPemalangLogo: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  if (variant === 'light') {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <img
          src="/assets/images/logo-lazismu-pemalang.png"
          alt="Logo Lazismu Kabupaten Pemalang"
          className="h-10 sm:h-11 w-auto object-contain"
        />
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 bg-[#EA580C]">
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="5.5" fill="#FFFFFF" />
          <path
            d="M16 3.5v4M16 24.5v4M3.5 16h4M24.5 16h4M7.2 7.2l2.8 2.8M22 22l2.8 2.8M24.8 7.2L22 10M10 22l-2.8 2.8"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-bebas text-[21px] text-[#18181B]">SiZakatMu</span>
        <span className="text-[12px] font-semibold text-[#52525B]">
          Lazismu Pemalang
        </span>
      </div>
    </div>
  );
};

const DeterministicQrSvg: React.FC<{ serial: string }> = ({ serial }) => {
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < serial.length; i++) {
      hash ^= serial.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 15;
    const grid: { r: number; c: number }[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const topLeft = r < 4 && c < 4;
        const topRight = r < 4 && c >= size - 4;
        const bottomLeft = r >= size - 4 && c < 4;
        if (topLeft || topRight || bottomLeft) {
          const lr = r < 4 ? r : r - (size - 4);
          const lc = c < 4 ? c : c - (size - 4);
          const isBorder = lr === 0 || lr === 3 || lc === 0 || lc === 3;
          const isCenter = lr === 1 || lr === 2 ? lc === 1 || lc === 2 : false;
          if (isBorder || isCenter) grid.push({ r, c });
        } else {
          const seed = Math.abs(Math.imul(hash ^ (r * 31 + c * 17), 2654435761));
          if (seed % 3 !== 0) grid.push({ r, c });
        }
      }
    }
    return grid;
  }, [serial]);

  return (
    <div className="p-3 bg-white rounded-[8px] border border-[#E4E4E7] inline-flex flex-col items-center">
      <svg
        viewBox="0 0 15 15"
        className="w-24 h-24 text-[#18181B]"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR Verifikasi ${serial}`}
      >
        <rect width="15" height="15" fill="#FFFFFF" />
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.c}
            y={cell.r}
            width="1"
            height="1"
            fill={cell.r === 7 && cell.c === 7 ? '#EA580C' : '#18181B'}
          />
        ))}
      </svg>
      <span className="text-[12px] font-bold tracking-[0.04em] uppercase text-[#52525B] mt-1.5">
        Verifikasi BSZ
      </span>
    </div>
  );
};

const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
  const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
};

// Clean Editorial Section Header dengan Split-Text Mask Reveal & Curtain Reveal
const SectionHeader: React.FC<{
  number: string;
  label: string;
  headline: string;
  summary: string;
  keyPoints: string[];
}> = ({ number, label, headline, summary, keyPoints }) => {
  const [headerRef, isRevealed] = useInViewOnce(0.15, '0px 0px -40px 0px');
  return (
    <div
      ref={headerRef}
      className={`mb-10 pb-8 border-b border-[#E4E4E7] grid grid-cols-1 lg:grid-cols-12 gap-6 items-end curtain-reveal ${
        isRevealed ? 'is-revealed' : ''
      }`}
    >
      <div className="lg:col-span-7 space-y-3">
        <div className="text-[13px] font-bold tracking-[0.08em] uppercase text-[#EA580C]">
          {number} / {label}
        </div>
        <h2 className="font-bebas text-[#18181B] text-[clamp(34px,3.8vw,50px)] leading-[1.02] text-balance">
          <span className="split-mask-line">
            <span className="split-mask-inner">{headline}</span>
          </span>
        </h2>
        <p className="text-[17px] leading-[1.55] text-[#27272A] max-w-[56ch]">
          {summary}
        </p>
      </div>

      <div className="lg:col-span-5 lg:text-right">
        <div className="text-[13px] font-medium text-[#52525B] leading-[1.7]">
          {keyPoints.join(' · ')}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const districtTrackRef = useRef<HTMLDivElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [trackScrollPct, setTrackScrollPct] = useState(0);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHeroRevealed(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const [showStickyRail, setShowStickyRail] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState('penghimpunan');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedMomentModal, setSelectedMomentModal] =
    useState<DistributionMoment | null>(null);

  const triggerToast = useCallback((text: string) => {
    setToastMessage(text);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let ticking = false;
    let lastSticky = false;
    let lastSection = 'penghimpunan';

    const updateScrollState = () => {
      const y = window.scrollY || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progressRatio =
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      // Direct GPU DOM updates (zero React re-renders during scroll)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progressRatio})`;
      }
      if (heroImgRef.current && !reducedMotion && y < window.innerHeight * 1.2) {
        const parallaxY = Math.min(88, Math.round(y * 0.14));
        heroImgRef.current.style.transform = `translate3d(0, ${parallaxY}px, 0) scale(1.06)`;
      }

      const nextSticky = y > Math.max(380, window.innerHeight * 0.62);
      if (nextSticky !== lastSticky) {
        lastSticky = nextSticky;
        setShowStickyRail(nextSticky);
      }

      const sectionIds = [
        'penghimpunan',
        'prioritas-saw',
        'penyaluran',
        'pemalang',
      ];
      const probeOffset = y + window.innerHeight * 0.34;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= probeOffset) {
          if (sectionIds[i] !== lastSection) {
            lastSection = sectionIds[i];
            setActiveSectionId(sectionIds[i]);
          }
          break;
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  // Navigation & Modal State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeOverlayView, setActiveOverlayView] = useState<'verify' | 'portal' | null>(null);
  const [verifySerialInput, setVerifySerialInput] = useState('BSZ-PML-2026-00142');
  const [bszRecords, setBszRecords] = useState<BszRecord[]>(INITIAL_BSZ_RECORDS);
  const [latestIssuedBsz, setLatestIssuedBsz] = useState<BszRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveOverlayView(null);
        setSelectedMomentModal(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCopySerial = (serial: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(serial).catch(() => {});
    }
    triggerToast(`Nomor seri ${serial} disalin ke papan klip.`);
  };

  // Dynamic Data State (Hydrated from Laravel 12 API when php artisan serve is active)
  const [districts, setDistricts] = useState<DistrictItem[]>(INITIAL_DISTRICTS);
  const [mustahikList, setMustahikList] = useState<MustahikItem[]>(INITIAL_MUSTAHIK);
  const [baseCollectedFund, setBaseCollectedFund] = useState(592400000);

  useEffect(() => {
    let active = true;
    const syncFromBackend = async () => {
      const [transparencyRes, spkRes, txRes] = await Promise.all([
        backendApi.getTransparency(),
        backendApi.getSpkEvaluate(),
        backendApi.getTransactions(),
      ]);
      if (!active) return;
      if (transparencyRes?.data?.districts?.length) {
        setDistricts(transparencyRes.data.districts);
        setBaseCollectedFund(transparencyRes.data.acr.totalCollected);
      }
      if (spkRes?.data?.ranked?.length) {
        setMustahikList(spkRes.data.ranked);
      }
      if (txRes?.data?.length) {
        setBszRecords(txRes.data);
      }
    };
    syncFromBackend();
    return () => {
      active = false;
    };
  }, []);

  // Pillar 01: 5 Zakat Calculators
  const [zakatType, setZakatType] = useState<
    'profesi' | 'maal' | 'perdagangan' | 'pertanian' | 'fitrah'
  >('profesi');

  const goldPricePerGram = 1480000;
  const nisabMaalAnnual = 85 * goldPricePerGram;
  const nisabProfesiMonthly = Math.round(nisabMaalAnnual / 12);

  const [monthlySalary, setMonthlySalary] = useState(12500000);
  const [monthlyBonus, setMonthlyBonus] = useState(1500000);
  const [monthlyNeeds, setMonthlyNeeds] = useState(0);

  const [savingsAsset, setSavingsAsset] = useState(145000000);
  const [goldAsset, setGoldAsset] = useState(25000000);
  const [dueDebtMaal, setDueDebtMaal] = useState(10000000);

  const [businessCapital, setBusinessCapital] = useState(160000000);
  const [businessProfit, setBusinessProfit] = useState(35000000);
  const [businessDebt, setBusinessDebt] = useState(15000000);

  const [harvestKg, setHarvestKg] = useState(1850);
  const [irrigationType, setIrrigationType] = useState<'irigasi' | 'tadah_hujan'>('irigasi');
  const [gabahPricePerKg, setGabahPricePerKg] = useState(6800);

  const [familyMembers, setFamilyMembers] = useState(4);
  const [riceGrade, setRiceGrade] = useState<'medium' | 'premium'>('medium');

  const [muzakkiName, setMuzakkiName] = useState('');
  const [muzakkiDistrict, setMuzakkiDistrict] = useState('Pemalang');
  const [paymentChannel, setPaymentChannel] = useState('QRIS Lazismu Pemalang');
  const [formError, setFormError] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const zakatCalculation = useMemo(() => {
    if (zakatType === 'profesi') {
      const netMonthly = Math.max(0, monthlySalary + monthlyBonus - monthlyNeeds);
      const isAboveNisab = netMonthly >= nisabProfesiMonthly;
      const amount = Math.round(netMonthly * 0.025);
      return {
        title: 'Zakat Profesi (Penghasilan)',
        netBase: netMonthly,
        nisabLabel: formatRupiah(nisabProfesiMonthly) + ' / bln',
        isAboveNisab,
        rateLabel: '2,5% Penghasilan Bersih',
        amount,
        extraNote: isAboveNisab
          ? 'Penghasilan melampaui nisab setara 85g emas per tahun.'
          : 'Di bawah nisab bulanan; dana dicatat sebagai Infak Terikat.',
      };
    }

    if (zakatType === 'maal') {
      const netWealth = Math.max(0, savingsAsset + goldAsset - dueDebtMaal);
      const isAboveNisab = netWealth >= nisabMaalAnnual;
      const amount = Math.round(netWealth * 0.025);
      return {
        title: 'Zakat Maal (Harta Simpanan)',
        netBase: netWealth,
        nisabLabel: formatRupiah(nisabMaalAnnual) + ' (85g Emas)',
        isAboveNisab,
        rateLabel: '2,5% Harta Bersih (Haul 1 Tahun)',
        amount,
        extraNote: isAboveNisab
          ? 'Total aset bersih memenuhi nisab 85 gram emas.'
          : 'Total aset bersih belum mencapai nisab 85 gram emas.',
      };
    }

    if (zakatType === 'perdagangan') {
      const netTrade = Math.max(0, businessCapital + businessProfit - businessDebt);
      const isAboveNisab = netTrade >= nisabMaalAnnual;
      const amount = Math.round(netTrade * 0.025);
      return {
        title: 'Zakat Perdagangan & Niaga',
        netBase: netTrade,
        nisabLabel: formatRupiah(nisabMaalAnnual) + ' (85g Emas)',
        isAboveNisab,
        rateLabel: '2,5% Aset Lancar Bersih',
        amount,
        extraNote: isAboveNisab
          ? 'Aset usaha berputar melampaui nisab 85 gram emas.'
          : 'Aset usaha belum mencapai nisab tahunan.',
      };
    }

    if (zakatType === 'pertanian') {
      const nisabKg = 653;
      const isAboveNisab = harvestKg >= nisabKg;
      const rate = irrigationType === 'irigasi' ? 0.05 : 0.1;
      const zakatKg = Math.round(harvestKg * rate * 10) / 10;
      const amount = Math.round(zakatKg * gabahPricePerKg);
      return {
        title: 'Zakat Pertanian (Gabah Pemalang)',
        netBase: harvestKg * gabahPricePerKg,
        nisabLabel: '653 kg Gabah Kering Panen',
        isAboveNisab,
        rateLabel:
          irrigationType === 'irigasi'
            ? `5% Irigasi Teknis (${zakatKg} kg gabah)`
            : `10% Tadah Hujan (${zakatKg} kg gabah)`,
        amount,
        extraNote: `Konversi ${zakatKg} kg gabah × ${formatRupiah(
          gabahPricePerKg
        )}/kg (Harga acuan petani Pemalang).`,
      };
    }

    const ricePrice = riceGrade === 'medium' ? 14500 : 16000;
    const totalKg = familyMembers * 2.5;
    const amount = Math.round(totalKg * ricePrice);
    return {
      title: 'Zakat Fitrah (Beras Lokal Pemalang)',
      netBase: amount,
      nisabLabel: '2,5 kg Beras / Jiwa',
      isAboveNisab: true,
      rateLabel: `${familyMembers} Jiwa × 2,5 kg (${totalKg} kg beras)`,
      amount,
      extraNote:
        riceGrade === 'medium'
          ? 'Beras Medium Pantura Pemalang (Rp 14.500/kg).'
          : 'Beras Premium Randudongkal (Rp 16.000/kg).',
    };
  }, [
    zakatType,
    monthlySalary,
    monthlyBonus,
    monthlyNeeds,
    nisabProfesiMonthly,
    savingsAsset,
    goldAsset,
    dueDebtMaal,
    nisabMaalAnnual,
    businessCapital,
    businessProfit,
    businessDebt,
    harvestKg,
    irrigationType,
    gabahPricePerKg,
    familyMembers,
    riceGrade,
  ]);

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!muzakkiName.trim()) {
      setFormError('Mohon isi nama lengkap muzakki atau atas nama keluarga.');
      return;
    }
    if (zakatCalculation.amount < 10000) {
      setFormError('Nominal zakat/infak minimal Rp 10.000 untuk penerbitan BSZ.');
      return;
    }
    setFormError('');
    setIsProcessingPayment(true);

    const matchedDistrict = districts.find((d) => d.name === muzakkiDistrict);
    const apiRes = await backendApi.checkoutZakat({
      muzakki_name: muzakkiName.trim(),
      district_slug: matchedDistrict?.id || 'pemalang',
      zakat_type: zakatType,
      amount: zakatCalculation.amount,
      payment_method: paymentChannel,
      simulate_paid: true,
    });

    if (apiRes?.data?.bsz) {
      const issued = apiRes.data.bsz;
      setBszRecords((prev) => [issued, ...prev]);
      setLatestIssuedBsz(issued);
      setVerifySerialInput(issued.serial);
      setBaseCollectedFund((prev) => prev + zakatCalculation.amount);
      setIsProcessingPayment(false);
      triggerToast(`BSZ ${issued.serial} tersimpan di server & siap diunduh PDF.`);
      return;
    }

    // Offline fallback when php artisan serve is not running
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    const newSerial = `BSZ-PML-2026-${randomNum}`;
    const newRecord: BszRecord = {
      serial: newSerial,
      muzakkiName: muzakkiName.trim(),
      district: muzakkiDistrict,
      zakatType: zakatCalculation.title,
      amount: zakatCalculation.amount,
      paymentMethod: paymentChannel,
      date: '14 Des 2026 · Baru saja',
      status: 'Terkumpul',
      allocatedTo: `Siap disalurkan melalui pos Lazismu ${muzakkiDistrict}`,
    };

    setBszRecords((prev) => [newRecord, ...prev]);
    setLatestIssuedBsz(newRecord);
    setVerifySerialInput(newSerial);
    setBaseCollectedFund((prev) => prev + zakatCalculation.amount);
    setIsProcessingPayment(false);
    triggerToast(`BSZ ${newSerial} berhasil diterbitkan (mode simulasi lokal).`);
  };

  const applyZakatScenario = (scenario: 'asn_pemalang' | 'petani_comal' | 'fitrah_keluarga') => {
    setLatestIssuedBsz(null);
    if (scenario === 'asn_pemalang') {
      setZakatType('profesi');
      setMonthlySalary(12500000);
      setMonthlyBonus(1500000);
      setMonthlyNeeds(0);
      triggerToast('Simulasi dimuat: Zakat Profesi ASN Kab. Pemalang.');
    } else if (scenario === 'petani_comal') {
      setZakatType('pertanian');
      setHarvestKg(1850);
      setIrrigationType('irigasi');
      setGabahPricePerKg(6800);
      triggerToast('Simulasi dimuat: Panen Gabah Irigasi Kec. Comal.');
    } else if (scenario === 'fitrah_keluarga') {
      setZakatType('fitrah');
      setFamilyMembers(4);
      setRiceGrade('premium');
      triggerToast('Simulasi dimuat: Zakat Fitrah 4 Jiwa Beras Randudongkal.');
    }
  };

  // Pillar 02: SPK SAW
  const [weights, setWeights] = useState({
    c1: 30,
    c2: 20,
    c3: 20,
    c4: 15,
    c5: 15,
  });
  const [sawViewTab, setSawViewTab] = useState<'ranking' | 'matrix_x' | 'matrix_r'>('ranking');
  const [inspectedMustahikId, setInspectedMustahikId] = useState('MST-001');

  const applyWeightPreset = (preset: 'standard' | 'vulnerable' | 'economy') => {
    if (preset === 'standard') {
      setWeights({ c1: 30, c2: 20, c3: 20, c4: 15, c5: 15 });
      triggerToast('Bobot SPK SAW diatur ke komposisi Standar Lazismu.');
    } else if (preset === 'vulnerable') {
      setWeights({ c1: 20, c2: 20, c3: 15, c4: 30, c5: 15 });
      triggerToast('Bobot SPK SAW memprioritaskan Lansia & Kelompok Rentan.');
    } else if (preset === 'economy') {
      setWeights({ c1: 40, c2: 25, c3: 15, c4: 10, c5: 10 });
      triggerToast('Bobot SPK SAW memprioritaskan Kerentanan Ekonomi.');
    }
  };

  const sawResults = useMemo(() => {
    const totalWeight =
      weights.c1 + weights.c2 + weights.c3 + weights.c4 + weights.c5 || 1;
    const normW = {
      c1: weights.c1 / totalWeight,
      c2: weights.c2 / totalWeight,
      c3: weights.c3 / totalWeight,
      c4: weights.c4 / totalWeight,
      c5: weights.c5 / totalWeight,
    };

    const minC1 = Math.min(...mustahikList.map((m) => m.c1_income));
    const maxC2 = Math.max(...mustahikList.map((m) => m.c2_dependents));
    const minC3 = Math.min(...mustahikList.map((m) => m.c3_house));
    const maxC4 = Math.max(...mustahikList.map((m) => m.c4_vulnerable));
    const maxC5 = Math.max(...mustahikList.map((m) => m.c5_urgency));

    const evaluated = mustahikList.map((m) => {
      const r1 = minC1 / m.c1_income;
      const r2 = m.c2_dependents / maxC2;
      const r3 = minC3 / m.c3_house;
      const r4 = m.c4_vulnerable / maxC4;
      const r5 = m.c5_urgency / maxC5;

      const preferenceV =
        normW.c1 * r1 +
        normW.c2 * r2 +
        normW.c3 * r3 +
        normW.c4 * r4 +
        normW.c5 * r5;

      return {
        ...m,
        r: { r1, r2, r3, r4, r5 },
        preferenceV,
      };
    });

    const sorted = [...evaluated].sort((a, b) => b.preferenceV - a.preferenceV);
    return {
      totalWeight,
      normW,
      ranked: sorted,
    };
  }, [mustahikList, weights]);

  const inspectedMustahik = useMemo(
    () =>
      sawResults.ranked.find((m) => m.id === inspectedMustahikId) ||
      sawResults.ranked[0],
    [sawResults.ranked, inspectedMustahikId]
  );

  // Pillar 03: Simulasi Amil Lapangan + Featured Story Selector (Asymmetric Layout)
  const [featuredStoryIdx, setFeaturedStoryIdx] = useState(0);
  const pendingMustahik = useMemo(
    () => sawResults.ranked.filter((m) => m.status === 'Siap Salur'),
    [sawResults]
  );

  const [selectedMustahikId, setSelectedMustahikId] = useState('MST-001');
  const [amilNoteInput, setAmilNoteInput] = useState(
    'Santunan tunai & paket sembako diserahkan langsung di kediaman mustahik oleh Amil Lazismu Pemalang.'
  );
  const [disburseFeedback, setDisburseFeedback] = useState('');

  useEffect(() => {
    if (
      pendingMustahik.length > 0 &&
      !pendingMustahik.some((m) => m.id === selectedMustahikId)
    ) {
      setSelectedMustahikId(pendingMustahik[0].id);
    }
  }, [pendingMustahik, selectedMustahikId]);

  const handleConfirmAmilDisbursement = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = mustahikList.find((m) => m.id === selectedMustahikId);
    if (!target || target.status === 'Tersalurkan') return;

    const noteText = amilNoteInput.trim() || 'Tersalurkan oleh Amil.';
    await backendApi.confirmDistribution({
      mustahik_code: target.id,
      field_note: noteText,
    });

    setMustahikList((prev) =>
      prev.map((m) =>
        m.id === target.id
          ? {
              ...m,
              status: 'Tersalurkan',
              disbursedNote: noteText,
            }
          : m
      )
    );

    setDistricts((prev) =>
      prev.map((d) =>
        d.id === target.districtId
          ? {
              ...d,
              mustahikCount: d.mustahikCount + 1,
              disbursedAmount: d.disbursedAmount + target.recommendedGrant,
              allocationShare: Math.min(99, d.allocationShare + 2),
            }
          : d
      )
    );

    setBszRecords((prev) => {
      const idx = prev.findIndex((r) => r.status === 'Terkumpul');
      if (idx === -1) return prev;
      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        status: 'Tersalurkan',
        allocatedTo: `${target.name} (Kec. ${target.districtName}, Ashnaf ${target.ashnaf})`,
      };
      return updated;
    });

    setDisburseFeedback(
      `Penyaluran untuk ${target.name} (${target.districtName}) sebesar ${formatRupiah(
        target.recommendedGrant
      )} berhasil dikonfirmasi dan memperbarui indeks ACR.`
    );
    triggerToast(`Amanah tersalurkan ke ${target.name} (${target.districtName}).`);
  };

  // Pillar 04: District Distribution Board (14 Kecamatan) & ACR
  const [subRegionFilter, setSubRegionFilter] = useState<'Semua' | 'Timur' | 'Tengah' | 'Selatan'>('Semua');
  const [selectedDistrictId, setSelectedDistrictId] = useState('belik');

  const filteredDistricts = useMemo(() => {
    if (subRegionFilter === 'Semua') return districts;
    return districts.filter((d) => d.subRegion === subRegionFilter);
  }, [districts, subRegionFilter]);

  useEffect(() => {
    if (
      filteredDistricts.length > 0 &&
      !filteredDistricts.some((d) => d.id === selectedDistrictId)
    ) {
      setSelectedDistrictId(filteredDistricts[0].id);
    }
  }, [filteredDistricts, selectedDistrictId]);

  const activeDistrict = useMemo(
    () =>
      districts.find((d) => d.id === selectedDistrictId) ||
      filteredDistricts[0] ||
      districts[0],
    [districts, selectedDistrictId, filteredDistricts]
  );

  const acrMetrics = useMemo(() => {
    const totalDisbursed = districts.reduce(
      (sum, d) => sum + d.disbursedAmount,
      0
    );
    const totalMustahik = districts.reduce(
      (sum, d) => sum + d.mustahikCount,
      0
    );
    const totalMuzakki = districts.reduce((sum, d) => sum + d.muzakkiCount, 0);
    const ratio = Math.min(
      100,
      Math.round((totalDisbursed / baseCollectedFund) * 1000) / 10
    );
    let category = 'Highly Effective (ZCP Standard)';
    if (ratio < 70) category = 'Below Optimal';
    else if (ratio < 85) category = 'Effective';

    return {
      totalCollected: baseCollectedFund,
      totalDisbursed,
      totalMustahik,
      totalMuzakki,
      ratio,
      category,
    };
  }, [districts, baseCollectedFund]);

  const verifiedBszResult = useMemo(() => {
    const clean = verifySerialInput.trim().toUpperCase();
    return bszRecords.find((r) => r.serial.toUpperCase() === clean) || null;
  }, [bszRecords, verifySerialInput]);

  const [districtBoardRef, districtBoardInView] = useInViewOnce(
    0.1,
    '0px 0px -30px 0px'
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const featuredMoment = DISTRIBUTION_MOMENTS[featuredStoryIdx];
  const activeChapterMeta =
    [
      { id: 'penghimpunan', num: '01', label: 'Penghimpunan' },
      { id: 'prioritas-saw', num: '02', label: 'Prioritas SAW' },
      { id: 'penyaluran', num: '03', label: 'Penyaluran' },
      { id: 'pemalang', num: '04', label: 'Pemalang' },
    ].find((c) => c.id === activeSectionId) || {
      id: 'penghimpunan',
      num: '01',
      label: 'Penghimpunan',
    };

  const handleTrackScroll = () => {
    const el = districtTrackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setTrackScrollPct(0);
      return;
    }
    setTrackScrollPct(Math.round((el.scrollLeft / maxScroll) * 100));
  };

  const nudgeDistrictTrack = (dir: -1 | 1) => {
    const el = districtTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FFFFFF] text-[#18181B] font-figtree selection:bg-[#EA580C] selection:text-white"
    >
      {/* DYNAMIC ISLAND / MORPHING PILL (Satu-satunya elemen dengan backdrop-blur, per antislop R-10) */}
      <aside
        aria-label="Dynamic Island Navigasi & Progres Halaman"
        onMouseEnter={() => setIslandExpanded(true)}
        onMouseLeave={() => setIslandExpanded(false)}
        className={`fixed top-3.5 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showStickyRail
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-full border border-[#E4E4E7] shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            islandExpanded ? 'px-4 py-2 max-w-[94vw]' : 'px-3.5 py-1.5 max-w-[92vw]'
          }`}
          style={{
            backgroundColor: 'rgba(24, 18, 14, 0.92)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div className="flex items-center gap-3 sm:gap-4 text-white">
            <button
              type="button"
              onClick={() => setIslandExpanded((prev) => !prev)}
              aria-expanded={islandExpanded}
              className="inline-flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap focus-ring-dark rounded-full px-1.5 py-0.5"
            >
              <span className="w-2 h-2 rounded-full bg-[#FDBA74]" aria-hidden="true" />
              <span className="text-[#FDBA74] tabular-nums">{activeChapterMeta.num}</span>
              <span>{activeChapterMeta.label}</span>
              <span className="hidden sm:inline text-white/50">·</span>
              <span className="hidden sm:inline text-[12px] text-white/80 tabular-nums">
                ACR {acrMetrics.ratio.toFixed(1)}%
              </span>
            </button>

            <nav
              aria-label="Navigasi Bab Halaman"
              className={`hidden md:flex items-center gap-1 overflow-hidden transition-all duration-300 ${
                islandExpanded ? 'max-w-[420px] opacity-100' : 'max-w-0 opacity-0'
              }`}
            >
              {[
                { id: 'penghimpunan', num: '01', label: 'Hitung' },
                { id: 'prioritas-saw', num: '02', label: 'SAW' },
                { id: 'penyaluran', num: '03', label: 'Salur' },
                { id: 'pemalang', num: '04', label: '14 Kec.' },
              ].map((chap) => {
                const isCurrent = activeSectionId === chap.id;
                return (
                  <a
                    key={chap.id}
                    href={`#${chap.id}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors focus-ring-dark ${
                      isCurrent
                        ? 'bg-[#EA580C] text-white'
                        : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {chap.num} {chap.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 pl-1 border-l border-white/15">
              <button
                type="button"
                onClick={() => setActiveOverlayView('portal')}
                className="text-[12px] font-semibold text-white/85 hover:text-white whitespace-nowrap px-2 py-1 rounded-full hover:bg-white/10 transition-colors focus-ring-dark"
              >
                Portal ({bszRecords.length})
              </button>
              <a
                href="#penghimpunan"
                className="btn-directional h-[30px] px-3.5 rounded-full bg-[#EA580C] text-white text-[12px] font-semibold inline-flex items-center whitespace-nowrap focus-ring-dark"
                style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
              >
                Tunaikan
              </a>
            </div>
          </div>

          <div aria-hidden="true" className="absolute bottom-0 inset-x-0 h-[2px] bg-white/10">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#FDBA74]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </aside>

      {/* HERO */}
      <header className="relative min-h-[100svh] flex flex-col justify-between bg-[#18120E] text-[#FFFFFF] overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden hero-curtain-media">
          <img
            ref={heroImgRef}
            src="/assets/images/lazismu-relawan-ramadhan.jpg"
            alt="Barisan relawan Lazismu menjalankan kampanye zakat di lapangan"
            className="w-full h-full object-cover object-center will-change-transform"
            style={{
              transform: 'translate3d(0, 0px, 0) scale(1.06)',
            }}
          />
          <SubtleShaderCanvas
            reducedMotion={reducedMotion}
            className="absolute inset-0 w-full h-full mix-blend-screen opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(24, 18, 14, 0.72) 0%, rgba(24, 18, 14, 0.44) 45%, rgba(24, 18, 14, 0.88) 100%)',
            }}
          />
        </div>

        {/* Clean Top Navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="relative z-20 px-[var(--gutter)] pt-6 pb-4 flex items-center justify-between gap-4 border-b border-white/15"
        >
          <a
            href="#top"
            className="focus-ring-dark rounded-[8px]"
            aria-label="Beranda SiZakatMu Lazismu Kabupaten Pemalang"
          >
            <LazismuPemalangLogo variant="light" />
          </a>

          <div className="hidden lg:flex items-center gap-8 text-[15px] font-medium">
            {[
              { id: 'penghimpunan', label: 'Penghimpunan' },
              { id: 'prioritas-saw', label: 'Prioritas SAW' },
              { id: 'penyaluran', label: 'Penyaluran' },
              { id: 'pemalang', label: 'Pemalang' },
            ].map((navItem) => (
              <a
                key={navItem.id}
                href={`#${navItem.id}`}
                className="py-1 text-white/85 hover:text-white border-b border-transparent hover:border-[#FDBA74] transition-colors focus-ring-dark"
              >
                {navItem.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveOverlayView('portal')}
              className="hidden sm:inline-flex items-center gap-2 text-[14px] font-semibold text-white/90 hover:text-white focus-ring-dark"
            >
              <span>Portal Muzakki</span>
              <span className="px-2 py-0.5 text-[12px] font-bold rounded-[6px] bg-white/15 text-white tabular-nums">
                {bszRecords.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-[44px] h-[44px] rounded-[10px] border border-white/30 inline-flex items-center justify-center text-white focus-ring-dark"
            >
              {mobileMenuOpen ? <IconClose /> : <IconMenu />}
            </button>

            <a
              href="#penghimpunan"
              className="inline-flex items-center justify-center h-[42px] px-5 rounded-full bg-white text-[#18181B] text-[14px] font-semibold hover:bg-[#FFF7ED] transition-colors focus-ring-dark"
            >
              Tunaikan Zakat
            </a>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="lg:hidden relative z-30 mx-[18px] mt-2 p-3 rounded-[14px] bg-[#FFFFFF] text-[#18181B] shadow-xl">
            <div className="flex flex-col gap-1 text-[16px] font-semibold">
              {[
                { label: '01 · Penghimpunan & BSZ', href: '#penghimpunan' },
                { label: '02 · Prioritas SPK SAW', href: '#prioritas-saw' },
                { label: '03 · Penyaluran Amil', href: '#penyaluran' },
                { label: '04 · Sebaran 14 Kecamatan', href: '#pemalang' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-[8px] hover:bg-[#F4F4F5] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <div className="h-[1px] bg-[#E4E4E7] my-1" />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveOverlayView('portal');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#EA580C] hover:bg-[#F4F4F5]"
              >
                Portal Muzakki ({bszRecords.length} BSZ)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveOverlayView('verify');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Verifikasi BSZ QR
              </button>
            </div>
          </div>
        )}

        {/* Hero Copy dengan tipografi stacked condensed display (referensi IPM) + Split-Text Mask Reveal */}
        <div className="relative z-10 px-[var(--gutter)] my-auto py-10 sm:py-14">
          <div className={`max-w-5xl ${heroRevealed ? 'is-revealed' : ''}`}>
            <div className="inline-block px-3 py-1 rounded-[4px] bg-[#EA580C] text-white text-[12px] font-bold tracking-[0.12em] uppercase mb-4">
              Lazismu Kabupaten Pemalang
            </div>

            <h1 className="font-bebas text-[clamp(62px,8.6vw,122px)] leading-[0.88] tracking-[0.01em] uppercase">
              <span className="split-mask-line">
                <span className="split-mask-inner text-[#FB923C]">
                  Tata Kelola Zakat
                </span>
              </span>
              <span className="split-mask-line">
                <span
                  className="split-mask-inner text-white"
                  style={{ transitionDelay: '90ms' }}
                >
                  Kabupaten Pemalang.
                </span>
              </span>
            </h1>

            <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.6] text-white/90 max-w-[48ch] text-pretty">
              Hitung lima jenis zakat dengan bukti setor ber-QR, urutkan mustahik
              delapan ashnaf menggunakan metode SAW, dan pantau penyalurannya di
              empat belas kecamatan Kabupaten Pemalang.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#penghimpunan"
                className="btn-directional inline-flex items-center h-[46px] px-7 rounded-full bg-[#EA580C] text-white text-[15px] font-semibold focus-ring-dark"
                style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
              >
                Mulai Hitung Zakat
              </a>

              <a
                href="#prioritas-saw"
                className="group inline-flex items-center gap-2 h-[46px] px-6 rounded-full bg-white text-[#18181B] text-[15px] font-semibold hover:bg-[#FFF7ED] transition-colors focus-ring-dark"
              >
                <span>Uji Simulasi SPK SAW</span>
                <IconArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {['Se-Pemalang (14 Kec.)', '8 Golongan Ashnaf', 'Terbuka & Transparan'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-[6px] bg-white/12 border border-white/15 text-[12px] font-semibold text-white/90"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Fact Band (Solid translucent, no stacked blur) */}
        <div className="relative z-10 border-t border-white/15 bg-[#18120E]/85">
          <div className="px-[var(--gutter)] grid grid-cols-2 md:grid-cols-4">
            <div className="py-4 sm:py-5 pr-4 border-b md:border-b-0 border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Cakupan
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1 tabular-nums">
                14 Kecamatan
              </div>
            </div>

            <div className="py-4 sm:py-5 px-4 border-l border-b md:border-b-0 border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Kepatuhan Syariah
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1 tabular-nums">
                8 Ashnaf
              </div>
            </div>

            <div className="py-4 sm:py-5 pr-4 md:px-4 md:border-l border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Seleksi Mustahik
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1">
                Metode SAW
              </div>
            </div>

            <div className="py-4 sm:py-5 pl-4 border-l border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Bukti Setor
              </div>
              <div className="font-bebas text-[26px] text-[#FDBA74] leading-none mt-1">
                BSZ QR
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* MARQUEE / INFINITE TICKER INTERAKTIF (Otomatis berhenti saat kursor mendekat) */}
      <div
        aria-label="Sorotan Tata Kelola Zakat Pemalang"
        className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[#18181B]"
      >
        <div className="px-[var(--gutter)] h-[46px] flex items-center">
          <div className="marquee-viewport w-full overflow-hidden">
            <div className="marquee-track flex items-center gap-8">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-8 shrink-0 pr-8">
                  {[
                    { text: '14 Kecamatan Kabupaten Pemalang', href: '#pemalang' },
                    { text: `ACR Real-Time ${acrMetrics.ratio.toFixed(1)}%`, href: '#pemalang' },
                    { text: 'SPK SAW 5 Kriteria Transparan', href: '#prioritas-saw' },
                    { text: 'BSZ QR Terverifikasi Instan', href: '#penghimpunan' },
                    { text: '8 Golongan Ashnaf Tersalur', href: '#penyaluran' },
                    { text: 'Sub Timur · Tengah · Selatan', href: '#pemalang' },
                  ].map((item, i) => (
                    <a
                      key={`${dup}-${i}`}
                      href={item.href}
                      className="inline-flex items-center gap-3 text-[13px] font-semibold text-[#27272A] hover:text-[#EA580C] transition-colors whitespace-nowrap focus-ring rounded-sm"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]" aria-hidden="true" />
                      <span>{item.text}</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          01 / PENGHIMPUNAN (2-Column Workspace)
      ==================================================================== */}
      <section
        id="penghimpunan"
        className="bg-[#FFFFFF] py-[var(--section-y)] border-b border-[#E4E4E7]"
      >
        <div className="px-[var(--gutter)]">
          <SectionHeader
            number="01"
            label="Penghimpunan"
            headline="Hitung Zakat dengan Presisi."
            summary="Setiap rupiah zakat terhitung sah sesuai nisab syariah dan langsung menerbitkan Bukti Setor Zakat ber-QR dalam hitungan detik."
            keyPoints={['5 Jenis Zakat Syariah', 'Nisab Emas & Gabah Lokal', 'BSZ QR Instan']}
          />

          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-[#52525B] mr-2">
              Skenario Cepat:
            </span>
            {[
              { id: 'asn_pemalang' as const, label: 'ASN Pemalang (Profesi)' },
              { id: 'petani_comal' as const, label: 'Petani Comal (1.850 kg Gabah)' },
              { id: 'fitrah_keluarga' as const, label: 'Keluarga 4 Jiwa (Fitrah)' },
            ].map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => applyZakatScenario(sc.id)}
                className="h-[36px] px-3.5 rounded-[8px] bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] transition-colors focus-ring"
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Kiri (6 cols): Kalkulator */}
            <div className="lg:col-span-6 rounded-[14px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-7">
              <div
                role="tablist"
                aria-label="Pilih Jenis Zakat"
                className="flex flex-wrap gap-2 pb-5 border-b border-[#E4E4E7]"
              >
                {[
                  { id: 'profesi' as const, label: 'Profesi' },
                  { id: 'maal' as const, label: 'Maal' },
                  { id: 'perdagangan' as const, label: 'Perdagangan' },
                  { id: 'pertanian' as const, label: 'Pertanian Pemalang' },
                  { id: 'fitrah' as const, label: 'Fitrah (Beras)' },
                ].map((tab) => {
                  const selected = zakatType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => {
                        setZakatType(tab.id);
                        setLatestIssuedBsz(null);
                      }}
                      className={`h-[38px] px-4 rounded-full text-[14px] font-semibold transition-colors focus-ring ${
                        selected
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-white text-[#18181B] border border-[#D4D4D8] hover:border-[#EA580C]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-4">
                {zakatType === 'profesi' && (
                  <>
                    <div>
                      <label htmlFor="inp-salary" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Penghasilan Tetap per Bulan (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-salary"
                          type="number"
                          min="0"
                          step="100000"
                          value={monthlySalary}
                          onChange={(e) => setMonthlySalary(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inp-bonus" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Tunjangan & Bonus Bulanan (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-bonus"
                          type="number"
                          min="0"
                          step="100000"
                          value={monthlyBonus}
                          onChange={(e) => setMonthlyBonus(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inp-needs" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Pengurang Kebutuhan Pokok (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-needs"
                          type="number"
                          min="0"
                          step="100000"
                          value={monthlyNeeds}
                          onChange={(e) => setMonthlyNeeds(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {zakatType === 'maal' && (
                  <>
                    <div>
                      <label htmlFor="inp-savings" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Tabungan / Deposito / Giro (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-savings"
                          type="number"
                          min="0"
                          step="500000"
                          value={savingsAsset}
                          onChange={(e) => setSavingsAsset(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inp-gold" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Nilai Emas / Perak / Surat Berharga (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-gold"
                          type="number"
                          min="0"
                          step="500000"
                          value={goldAsset}
                          onChange={(e) => setGoldAsset(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inp-debt-maal" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Hutang Jatuh Tempo (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-debt-maal"
                          type="number"
                          min="0"
                          step="500000"
                          value={dueDebtMaal}
                          onChange={(e) => setDueDebtMaal(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {zakatType === 'perdagangan' && (
                  <>
                    <div>
                      <label htmlFor="inp-cap" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Modal Usaha & Stok Barang (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-cap"
                          type="number"
                          min="0"
                          step="1000000"
                          value={businessCapital}
                          onChange={(e) => setBusinessCapital(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inp-profit" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Keuntungan Bersih & Piutang Lancar (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-profit"
                          type="number"
                          min="0"
                          step="500000"
                          value={businessProfit}
                          onChange={(e) => setBusinessProfit(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inp-bdebt" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Hutang Dagang Jatuh Tempo (Rp)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-bdebt"
                          type="number"
                          min="0"
                          step="500000"
                          value={businessDebt}
                          onChange={(e) => setBusinessDebt(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {zakatType === 'pertanian' && (
                  <>
                    <div>
                      <label htmlFor="inp-harvest" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Hasil Panen Gabah Kering (kg, Nisab 653 kg)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center justify-between focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <input
                          id="inp-harvest"
                          type="number"
                          min="0"
                          step="50"
                          value={harvestKg}
                          onChange={(e) => setHarvestKg(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-transparent px-1 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                        <span className="text-[12px] font-bold uppercase text-[#71717A]">KG</span>
                      </div>
                    </div>
                    <div>
                      <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Sistem Pengairan Sawah Pemalang
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setIrrigationType('irigasi')}
                          className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                            irrigationType === 'irigasi'
                              ? 'bg-[#EA580C] text-white border-[#EA580C]'
                              : 'bg-white text-[#18181B] border-[#D4D4D8]'
                          }`}
                        >
                          <div className="text-[12px] font-bold uppercase opacity-80">Tarif 5%</div>
                          <div className="text-[15px] font-bold mt-0.5">Irigasi Teknis</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIrrigationType('tadah_hujan')}
                          className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                            irrigationType === 'tadah_hujan'
                              ? 'bg-[#EA580C] text-white border-[#EA580C]'
                              : 'bg-white text-[#18181B] border-[#D4D4D8]'
                          }`}
                        >
                          <div className="text-[12px] font-bold uppercase opacity-80">Tarif 10%</div>
                          <div className="text-[15px] font-bold mt-0.5">Tadah Hujan</div>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inp-gabah-price" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Harga Konversi Gabah (Rp / kg)
                      </label>
                      <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
                        <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          id="inp-gabah-price"
                          type="number"
                          min="1000"
                          step="100"
                          value={gabahPricePerKg}
                          onChange={(e) => setGabahPricePerKg(Math.max(1000, Number(e.target.value)))}
                          className="w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {zakatType === 'fitrah' && (
                  <>
                    <div>
                      <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Jumlah Jiwa (2,5 kg Beras / Jiwa)
                      </span>
                      <div className="h-[48px] p-1 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center justify-between max-w-xs">
                        <button
                          type="button"
                          aria-label="Kurangi jumlah jiwa"
                          onClick={() => setFamilyMembers((prev) => Math.max(1, prev - 1))}
                          className="w-[38px] h-[38px] rounded-[8px] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] hover:bg-[#EA580C] hover:text-white transition-colors focus-ring"
                        >
                          −
                        </button>
                        <span className="font-bebas text-[22px] text-[#18181B] tabular-nums">
                          {familyMembers} Jiwa
                        </span>
                        <button
                          type="button"
                          aria-label="Tambah jumlah jiwa"
                          onClick={() => setFamilyMembers((prev) => prev + 1)}
                          className="w-[38px] h-[38px] rounded-[8px] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] hover:bg-[#EA580C] hover:text-white transition-colors focus-ring"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Standar Beras Lokal Pemalang
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setRiceGrade('medium')}
                          className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                            riceGrade === 'medium'
                              ? 'bg-[#EA580C] text-white border-[#EA580C]'
                              : 'bg-white text-[#18181B] border-[#D4D4D8]'
                          }`}
                        >
                          <div className="text-[12px] font-bold uppercase opacity-80">Rp 14.500 / kg</div>
                          <div className="text-[15px] font-bold mt-0.5">Beras Medium</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRiceGrade('premium')}
                          className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                            riceGrade === 'premium'
                              ? 'bg-[#EA580C] text-white border-[#EA580C]'
                              : 'bg-white text-[#18181B] border-[#D4D4D8]'
                          }`}
                        >
                          <div className="text-[12px] font-bold uppercase opacity-80">Rp 16.000 / kg</div>
                          <div className="text-[15px] font-bold mt-0.5">Beras Premium</div>
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <p className="pt-4 border-t border-[#E4E4E7] text-[14px] text-[#52525B]">
                  {zakatCalculation.extraNote}
                </p>
              </div>
            </div>

            {/* Kanan (6 cols): Panel Pembayaran & BSZ QR */}
            <div className="lg:col-span-6 rounded-[14px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    Expo Sandbox Simulator
                  </span>
                  <h3 className="text-[20px] sm:text-[22px] font-bold text-[#18181B] leading-tight mt-1">
                    {zakatCalculation.title}
                  </h3>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[12px] font-semibold text-[#52525B]">Estimasi Tunai</div>
                  <div className="font-bebas text-[36px] text-[#EA580C] leading-none mt-1 tabular-nums">
                    <SmoothNumber value={zakatCalculation.amount} formatter={formatRupiah} />
                  </div>
                </div>
              </div>

              <div className="my-5 overflow-hidden rounded-[8px] border border-[#E4E4E7] bg-white">
                <table className="w-full border-collapse text-left text-[14px]">
                  <tbody className="divide-y divide-[#E4E4E7]">
                    <tr>
                      <td className="py-3 px-4 text-[#52525B]">Batas Nisab Syariah</td>
                      <td className="py-3 px-4 text-right font-semibold text-[#18181B] tabular-nums">
                        {zakatCalculation.nisabLabel}
                      </td>
                    </tr>
                    <tr className="bg-[#FAFAFA]">
                      <td className="py-3 px-4 text-[#52525B]">Status Wajib Zakat</td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={`inline-block font-bold text-[12px] px-2.5 py-0.5 rounded-[6px] ${
                            zakatCalculation.isAboveNisab
                              ? 'bg-[#FFEDD5] text-[#EA580C]'
                              : 'bg-[#F4F4F5] text-[#3F3F46]'
                          }`}
                        >
                          {zakatCalculation.isAboveNisab ? 'Wajib Zakat' : 'Infak Terikat'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#52525B]">Ketentuan Tarif</td>
                      <td className="py-3 px-4 text-right font-semibold text-[#18181B] tabular-nums">
                        {zakatCalculation.rateLabel}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {latestIssuedBsz ? (
                <div className="mt-5 p-5 rounded-[12px] bg-white border border-[#EA580C]">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
                        <IconCheck className="w-4 h-4" />
                        <span>Bukti Setor Zakat (BSZ) Terbit</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bebas text-[24px] text-[#18181B]">
                          {latestIssuedBsz.serial}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySerial(latestIssuedBsz.serial)}
                          aria-label="Salin nomor seri BSZ"
                          className="h-[32px] px-3 rounded-[8px] bg-[#F4F4F5] text-[12px] font-semibold text-[#18181B] inline-flex items-center gap-1 hover:bg-[#E4E4E7] focus-ring"
                        >
                          <IconCopy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </button>
                      </div>
                      <p className="text-[14px] text-[#52525B]">
                        Atas nama <strong className="text-[#18181B]">{latestIssuedBsz.muzakkiName}</strong>{' '}
                        ({latestIssuedBsz.district}) sebesar{' '}
                        <strong className="text-[#EA580C]">{formatRupiah(latestIssuedBsz.amount)}</strong>.
                      </p>
                    </div>
                    <DeterministicQrSvg serial={latestIssuedBsz.serial} />
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setVerifySerialInput(latestIssuedBsz.serial);
                          setActiveOverlayView('verify');
                        }}
                        className="h-[38px] px-4 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold hover:bg-[#C2410C] transition-colors focus-ring"
                      >
                        Buka Verifikasi QR
                      </button>

                      <a
                        href={backendApi.getBszPdfUrl(latestIssuedBsz.serial)}
                        target="_blank"
                        rel="noreferrer"
                        className="h-[38px] px-4 rounded-full border border-[#18181B] bg-white text-[#18181B] text-[13px] font-semibold inline-flex items-center hover:bg-[#F4F4F5] transition-colors focus-ring"
                      >
                        Unduh BSZ PDF
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLatestIssuedBsz(null)}
                      className="text-[14px] font-semibold text-[#52525B] hover:text-[#18181B]"
                    >
                      Hitung Transaksi Baru
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSimulatePayment} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="muzakki-fullname" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                      Nama Lengkap Muzakki
                    </label>
                    <input
                      id="muzakki-fullname"
                      type="text"
                      placeholder="Nama Anda atau keluarga"
                      value={muzakkiName}
                      onChange={(e) => setMuzakkiName(e.target.value)}
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] focus-ring"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="muzakki-district" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Kecamatan Domisili
                      </label>
                      <div className="relative">
                        <select
                          id="muzakki-district"
                          value={muzakkiDistrict}
                          onChange={(e) => setMuzakkiDistrict(e.target.value)}
                          className="w-full h-[46px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] appearance-none focus-ring"
                        >
                          {districts.map((d) => (
                            <option key={d.id} value={d.name}>
                              Kec. {d.name}
                            </option>
                          ))}
                          <option value="Luar Pemalang">Luar Kab. Pemalang</option>
                        </select>
                        <IconChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="payment-channel" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Kanal Pembayaran
                      </label>
                      <div className="relative">
                        <select
                          id="payment-channel"
                          value={paymentChannel}
                          onChange={(e) => setPaymentChannel(e.target.value)}
                          className="w-full h-[46px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] appearance-none focus-ring"
                        >
                          <option value="QRIS Lazismu Pemalang">QRIS Lazismu Pemalang</option>
                          <option value="BSI Virtual Account">BSI Virtual Account</option>
                          <option value="Bank Jateng Syariah">Bank Jateng Syariah</option>
                        </select>
                        <IconChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>

                  {formError && (
                    <p role="status" className="text-[14px] font-semibold text-[#C2410C]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessingPayment}
                    className="w-full h-[48px] px-6 rounded-full bg-[#18181B] text-white text-[15px] font-semibold transition-colors hover:bg-[#EA580C] disabled:opacity-60 focus-ring"
                  >
                    {isProcessingPayment
                      ? 'Menerbitkan BSZ Digital...'
                      : `Tunaikan & Terbitkan BSZ (${formatRupiah(zakatCalculation.amount)})`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          02 / PRIORITAS SAW (Varied Rhythm: Top Horizontal Weight Strip + Full-Width Table)
      ==================================================================== */}
      <section
        id="prioritas-saw"
        className="bg-[#F8F9FA] py-[var(--section-y)] border-b border-[#E4E4E7]"
      >
        <div className="px-[var(--gutter)]">
          <SectionHeader
            number="02"
            label="Prioritas SAW"
            headline="Prioritas Mustahik Berbasis Data."
            summary="Keputusan penyaluran bebas subjektivitas: bobot lima kriteria terbuka dan normalisasi matematika SAW dapat diaudit langsung."
            keyPoints={['5 Kriteria Terukur', 'Normalisasi Cost & Benefit', 'Audit Rumus Terbuka']}
          />

          {/* Top Horizontal Weight Configurator Bar */}
          <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-5 sm:p-6 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                  Bobot Kriteria SAW
                </span>
                <span className="text-[13px] font-semibold text-[#52525B] tabular-nums">
                  Total Input: {sawResults.totalWeight}%
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'standard' as const, label: 'Standar' },
                  { id: 'vulnerable' as const, label: 'Lansia & Rentan' },
                  { id: 'economy' as const, label: 'Ekonomi' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyWeightPreset(p.id)}
                    className="h-[34px] px-3.5 rounded-[8px] bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] hover:bg-[#EA580C] hover:text-white transition-colors focus-ring"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {[
                { key: 'c1' as const, code: 'C1', name: 'Penghasilan', type: 'Cost' },
                { key: 'c2' as const, code: 'C2', name: 'Tanggungan', type: 'Benefit' },
                { key: 'c3' as const, code: 'C3', name: 'Kondisi Rumah', type: 'Cost' },
                { key: 'c4' as const, code: 'C4', name: 'Rentan', type: 'Benefit' },
                { key: 'c5' as const, code: 'C5', name: 'Urgensi', type: 'Benefit' },
              ].map((crit) => {
                const rawVal = weights[crit.key];
                const effectivePct = Math.round(sawResults.normW[crit.key] * 100);
                return (
                  <div key={crit.key}>
                    <label
                      htmlFor={`slider-${crit.key}`}
                      className="flex items-center justify-between text-[13px] font-semibold text-[#18181B] mb-2"
                    >
                      <span>
                        {crit.code} {crit.name} ({crit.type})
                      </span>
                      <span className="text-[#EA580C] tabular-nums">{effectivePct}%</span>
                    </label>
                    <input
                      id={`slider-${crit.key}`}
                      type="range"
                      min="5"
                      max="60"
                      step="5"
                      value={rawVal}
                      onChange={(e) =>
                        setWeights((prev) => ({
                          ...prev,
                          [crit.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full lazismu-slider"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full-Width Interactive SAW Table */}
          <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
              <div role="tablist" aria-label="Tampilan Tabel SPK SAW" className="flex flex-wrap gap-2">
                {[
                  { id: 'ranking' as const, label: '01 · Peringkat Preferensi (V)' },
                  { id: 'matrix_x' as const, label: '02 · Matriks Keputusan (X)' },
                  { id: 'matrix_r' as const, label: '03 · Normalisasi (R)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={sawViewTab === t.id}
                    onClick={() => setSawViewTab(t.id)}
                    className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                      sawViewTab === t.id
                        ? 'bg-[#18181B] text-white'
                        : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="text-[13px] text-[#52525B]">
                Klik baris untuk membedah rumus skor
              </span>
            </div>

            {sawViewTab === 'ranking' && (
              <div className="mt-4 overflow-hidden rounded-[8px] border border-[#E4E4E7]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                        <th scope="col" className="py-3 px-4 text-center">Rank</th>
                        <th scope="col" className="py-3 px-4">Mustahik & Kecamatan</th>
                        <th scope="col" className="py-3 px-4">Ashnaf</th>
                        <th scope="col" className="py-3 px-4 text-right">Rekomendasi</th>
                        <th scope="col" className="py-3 px-4 text-right">Skor (V)</th>
                        <th scope="col" className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                      {sawResults.ranked.map((item, idx) => {
                        const rankNumber = String(idx + 1).padStart(2, '0');
                        const barWidthPct = Math.min(100, Math.round(item.preferenceV * 100));
                        const isTop = idx === 0;
                        const isInspected = inspectedMustahik?.id === item.id;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setInspectedMustahikId(item.id)}
                            className={`cursor-pointer transition-colors hover:bg-[#FFF7ED] ${
                              isInspected ? 'bg-[#FFF7ED]' : ''
                            }`}
                          >
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`inline-flex w-8 h-8 rounded-[8px] items-center justify-center font-bebas text-[18px] ${
                                  isTop
                                    ? 'bg-[#EA580C] text-white'
                                    : 'bg-[#F4F4F5] text-[#18181B]'
                                }`}
                              >
                                {rankNumber}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[15px] text-[#18181B]">{item.name}</div>
                              <div className="text-[13px] text-[#52525B]">
                                Kec. {item.districtName} · {formatRupiah(item.c1_income)}/bln
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-block px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold bg-[#F4F4F5] text-[#18181B]">
                                {item.ashnaf}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold text-[#18181B]">
                              {formatRupiah(item.recommendedGrant)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="font-bebas text-[20px] text-[#18181B] leading-none">
                                {item.preferenceV.toFixed(4)}
                              </div>
                              <div className="mt-1.5 h-[4px] w-full rounded-[2px] bg-[#E4E4E7] overflow-hidden">
                                <div
                                  className="h-full rounded-[2px] transition-all duration-300"
                                  style={{
                                    width: `${barWidthPct}%`,
                                    backgroundColor: isTop ? '#EA580C' : '#EA580C',
                                  }}
                                />
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold ${
                                  item.status === 'Tersalurkan'
                                    ? 'bg-[#FFEDD5] text-[#EA580C]'
                                    : 'bg-[#F4F4F5] text-[#3F3F46]'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {inspectedMustahik && (
                  <div className="border-t border-[#E4E4E7] bg-[#F8F9FA] p-4 sm:px-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[14px]">
                    <div>
                      <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
                        Bedah Rumus Preferensi:
                      </span>
                      <div className="font-semibold text-[#18181B] mt-0.5">
                        {inspectedMustahik.name} ({inspectedMustahik.ashnaf}, {inspectedMustahik.districtName})
                      </div>
                      <div className="text-[13px] text-[#52525B] mt-1 tabular-nums">
                        V = ({sawResults.normW.c1.toFixed(2)}×{inspectedMustahik.r.r1.toFixed(2)}) + (
                        {sawResults.normW.c2.toFixed(2)}×{inspectedMustahik.r.r2.toFixed(2)}) + (
                        {sawResults.normW.c3.toFixed(2)}×{inspectedMustahik.r.r3.toFixed(2)}) + (
                        {sawResults.normW.c4.toFixed(2)}×{inspectedMustahik.r.r4.toFixed(2)}) + (
                        {sawResults.normW.c5.toFixed(2)}×{inspectedMustahik.r.r5.toFixed(2)})
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[12px] font-semibold text-[#52525B]">Skor Akhir V</div>
                        <div className="font-bebas text-[26px] leading-none text-[#EA580C] tabular-nums">
                          {inspectedMustahik.preferenceV.toFixed(4)}
                        </div>
                      </div>
                      {inspectedMustahik.status === 'Siap Salur' && (
                        <a
                          href="#penyaluran"
                          onClick={() => setSelectedMustahikId(inspectedMustahik.id)}
                          className="h-[36px] px-4 rounded-full bg-[#18181B] text-white text-[13px] font-semibold inline-flex items-center hover:bg-[#EA580C] transition-colors"
                        >
                          Salurkan
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sawViewTab === 'matrix_x' && (
              <div className="mt-4 overflow-hidden rounded-[8px] border border-[#E4E4E7]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[660px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                        <th scope="col" className="py-3 px-4">Mustahik</th>
                        <th scope="col" className="py-3 px-3 text-right">C1 (Cost)</th>
                        <th scope="col" className="py-3 px-3 text-center">C2 (Benefit)</th>
                        <th scope="col" className="py-3 px-3 text-center">C3 (Cost)</th>
                        <th scope="col" className="py-3 px-3 text-center">C4 (Benefit)</th>
                        <th scope="col" className="py-3 px-3 text-center">C5 (Benefit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                      {sawResults.ranked.map((m, idx) => (
                        <tr key={m.id} className="hover:bg-[#FFF7ED]">
                          <td className="py-3 px-4 font-semibold text-[#18181B]">
                            A{idx + 1} · {m.name}
                          </td>
                          <td className="py-3 px-3 text-right">{formatRupiah(m.c1_income)}</td>
                          <td className="py-3 px-3 text-center">{m.c2_dependents} jiwa</td>
                          <td className="py-3 px-3 text-center">{m.c3_house} / 5</td>
                          <td className="py-3 px-3 text-center">{m.c4_vulnerable} / 5</td>
                          <td className="py-3 px-3 text-center">{m.c5_urgency} / 5</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {sawViewTab === 'matrix_r' && (
              <div className="mt-4 overflow-hidden rounded-[8px] border border-[#E4E4E7]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[660px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                        <th scope="col" className="py-3 px-4">Mustahik</th>
                        <th scope="col" className="py-3 px-3 text-center">r1</th>
                        <th scope="col" className="py-3 px-3 text-center">r2</th>
                        <th scope="col" className="py-3 px-3 text-center">r3</th>
                        <th scope="col" className="py-3 px-3 text-center">r4</th>
                        <th scope="col" className="py-3 px-3 text-center">r5</th>
                        <th scope="col" className="py-3 px-4 text-right text-[#EA580C]">Skor V</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                      {sawResults.ranked.map((m) => (
                        <tr key={m.id} className="hover:bg-[#FFF7ED]">
                          <td className="py-3 px-4 font-semibold text-[#18181B]">{m.name}</td>
                          <td className="py-3 px-3 text-center">{m.r.r1.toFixed(3)}</td>
                          <td className="py-3 px-3 text-center">{m.r.r2.toFixed(3)}</td>
                          <td className="py-3 px-3 text-center">{m.r.r3.toFixed(3)}</td>
                          <td className="py-3 px-3 text-center">{m.r.r4.toFixed(3)}</td>
                          <td className="py-3 px-3 text-center">{m.r.r5.toFixed(3)}</td>
                          <td className="py-3 px-4 text-right font-bebas text-[20px] text-[#EA580C]">
                            {m.preferenceV.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ====================================================================
          03 / PENYALURAN (Asymmetric Rhythm: 1 Featured Photo + 3 Selectable Rows)
      ==================================================================== */}
      <section
        id="penyaluran"
        className="bg-[#FFFFFF] py-[var(--section-y)] border-b border-[#E4E4E7]"
      >
        <div className="px-[var(--gutter)]">
          <SectionHeader
            number="03"
            label="Penyaluran"
            headline="Dokumentasi & Konfirmasi Amil."
            summary="Amanah tidak berhenti di resi pembayaran: amil lapangan mencatat serah terima hingga status dana muzakki tuntas."
            keyPoints={['8 Golongan Ashnaf', 'Dokumentasi Lapangan', 'Jejak Dana Real-Time']}
          />

          {/* Pinned / Sticky Scrollytelling: Sticky Photo Frame Kiri (7 cols) + Story Chapters Kanan (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <article
              onClick={() => setSelectedMomentModal(featuredMoment)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedMomentModal(featuredMoment);
                }
              }}
              aria-label={`Lihat rincian dokumentasi ${featuredMoment.title}`}
              className="lg:col-span-7 lg:sticky lg:top-24 group cursor-pointer relative min-h-[410px] rounded-[12px] overflow-hidden flex flex-col justify-between text-white focus-ring transition-all duration-300"
              style={{ backgroundColor: featuredMoment.fallbackBg }}
            >
              <img
                key={featuredMoment.image}
                src={featuredMoment.image}
                alt={featuredMoment.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(24,18,14,0.65) 0%, rgba(24,18,14,0.18) 45%, rgba(24,18,14,0.88) 100%)',
                }}
              />

              <div className="relative z-10 p-5 flex items-center justify-between border-b border-white/15 text-[13px]">
                <span className="font-bold uppercase tracking-[0.08em] text-[#FDBA74]">
                  Program {featuredMoment.code} · {featuredMoment.region}
                </span>
                <span className="font-bebas text-[20px] text-white tabular-nums">
                  {featuredMoment.amount}
                </span>
              </div>

              <div className="relative z-10 p-6">
                <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-1">
                  {featuredMoment.ashnaf}
                </div>
                <h3 className="font-bebas text-[30px] sm:text-[34px] leading-tight text-white">
                  {featuredMoment.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-white/90 max-w-[50ch]">
                  {featuredMoment.description}
                </p>
              </div>
            </article>

            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              {DISTRIBUTION_MOMENTS.map((item, idx) => {
                const isSelected = featuredStoryIdx === idx;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onPointerMove={handleSpotlightMove}
                    onClick={() => setFeaturedStoryIdx(idx)}
                    className={`spotlight-card p-5 rounded-[12px] border text-left transition-all duration-300 focus-ring ${
                      isSelected
                        ? 'bg-[#18120E] text-white border-[#18120E] translate-x-1'
                        : 'bg-[#F8F9FA] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.08em]">
                      <span className={isSelected ? 'text-[#FDBA74]' : 'text-[#EA580C]'}>
                        {item.code} · {item.ashnaf}
                      </span>
                      <span className="tabular-nums">{item.amount}</span>
                    </div>
                    <div className="font-bold text-[16px] mt-1">{item.title}</div>
                    <div className={`text-[13px] mt-0.5 ${isSelected ? 'text-white/75' : 'text-[#52525B]'}`}>
                      {item.region} · {item.beneficiariesCount}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amil Handover Panel */}
          <div className="mt-8 rounded-[14px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                  Simulasi Amil Lapangan
                </span>
                <h3 className="text-[22px] font-bold text-[#18181B]">
                  Konfirmasi Serah Terima Mustahik
                </h3>
                <p className="text-[15px] text-[#52525B] leading-[1.55]">
                  Pilih kandidat mustahik berstatus <strong>Siap Salur</strong> dari peringkat SAW untuk memperbarui data penyaluran Pemalang dan rasio ACR.
                </p>
              </div>

              <form onSubmit={handleConfirmAmilDisbursement} className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="amil-mustahik-select" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                      Kandidat Mustahik (Prioritas SAW)
                    </label>
                    <div className="relative">
                      <select
                        id="amil-mustahik-select"
                        value={selectedMustahikId}
                        onChange={(e) => setSelectedMustahikId(e.target.value)}
                        disabled={pendingMustahik.length === 0}
                        className="w-full h-[46px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#D4D4D8] text-[14px] font-semibold text-[#18181B] appearance-none focus-ring"
                      >
                        {pendingMustahik.length > 0 ? (
                          pendingMustahik.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} (Kec. {m.districtName}, {formatRupiah(m.recommendedGrant)})
                            </option>
                          ))
                        ) : (
                          <option value="">Seluruh kandidat telah tersalurkan</option>
                        )}
                      </select>
                      <IconChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="amil-note-input" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                      Catatan Berita Acara Amil
                    </label>
                    <input
                      id="amil-note-input"
                      type="text"
                      value={amilNoteInput}
                      onChange={(e) => setAmilNoteInput(e.target.value)}
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[14px] font-medium text-[#18181B] focus-ring"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={pendingMustahik.length === 0}
                    className="btn-directional h-[44px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold inline-flex items-center gap-2 disabled:opacity-50 focus-ring"
                    style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
                  >
                    <IconCheck className="w-4 h-4" />
                    <span>Tandai Tersalurkan & Perbarui ACR</span>
                  </button>

                  <span className="text-[14px] font-semibold text-[#52525B] tabular-nums">
                    Antrean Siap Salur: <strong className="text-[#18181B]">{pendingMustahik.length} Mustahik</strong>
                  </span>
                </div>

                {disburseFeedback && (
                  <div
                    role="status"
                    className="p-3.5 rounded-[10px] bg-[#FFF7ED] border border-[#FDBA74] text-[14px] font-semibold text-[#EA580C]"
                  >
                    {disburseFeedback}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          04 / PEMALANG (14 Kecamatan District Board + ACR)
      ==================================================================== */}
      <section id="pemalang" className="bg-[#F8F9FA] py-[var(--section-y)]">
        <div className="px-[var(--gutter)]">
          <SectionHeader
            number="04"
            label="Pemalang"
            headline="Empat Belas Kecamatan, Satu Gerakan."
            summary="Dari pesisir Comal hingga lereng Slamet di Belik: pemerataan penyaluran zakat 14 kecamatan terpantau dalam satu papan terbuka."
            keyPoints={['Sub Timur · Tengah · Selatan', '14 Kecamatan Terpetakan', 'Rasio Efektivitas ACR']}
          />

          {/* Bento Grid ACR Metrics dengan Spotlight / Border Glow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div
              onPointerMove={handleSpotlightMove}
              className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                Total Penghimpunan
              </div>
              <div className="font-bebas text-[32px] text-[#18181B] leading-none mt-2 tabular-nums">
                <SmoothNumber value={acrMetrics.totalCollected} formatter={formatRupiah} />
              </div>
              <div className="text-[13px] text-[#52525B] mt-1">
                Dari {formatNumber(acrMetrics.totalMuzakki)} transaksi muzakki
              </div>
            </div>

            <div
              onPointerMove={handleSpotlightMove}
              className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                Total Penyaluran (14 Kec.)
              </div>
              <div className="font-bebas text-[32px] text-[#EA580C] leading-none mt-2 tabular-nums">
                <SmoothNumber value={acrMetrics.totalDisbursed} formatter={formatRupiah} />
              </div>
              <div className="text-[13px] text-[#52525B] mt-1">
                Menjangkau {formatNumber(acrMetrics.totalMustahik)} mustahik
              </div>
            </div>

            <div
              onPointerMove={handleSpotlightMove}
              className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
                Rasio ACR Real-Time
              </div>
              <div className="font-bebas text-[36px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
                <SmoothNumber value={acrMetrics.ratio} formatter={(v) => `${v.toFixed(1)}%`} />
              </div>
              <div className="text-[13px] font-semibold text-[#18181B] mt-1">
                {acrMetrics.category}
              </div>
            </div>

            <div
              onPointerMove={handleSpotlightMove}
              className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 flex flex-col justify-center transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between text-[12px] font-bold uppercase text-[#52525B] mb-2">
                <span>Efisiensi Salur</span>
                <span className="tabular-nums">{acrMetrics.ratio}%</span>
              </div>
              <div className="h-[8px] w-full rounded-[4px] bg-[#E4E4E7] overflow-hidden">
                <div
                  className="h-full rounded-[4px] bg-[#EA580C] transition-all duration-500"
                  style={{ width: `${acrMetrics.ratio}%` }}
                />
              </div>
              <p className="text-[13px] text-[#52525B] mt-2">
                Standar Zakat Core Principles: ≥ 85% sangat efektif.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div
              role="tablist"
              aria-label="Filter Sub-Wilayah Kabupaten Pemalang"
              className="flex flex-wrap gap-2"
            >
              {[
                { id: 'Semua' as const, label: 'Semua (14 Kecamatan)' },
                { id: 'Timur' as const, label: 'Sub Timur (4 Kec.)' },
                { id: 'Tengah' as const, label: 'Sub Tengah (3 Kec.)' },
                { id: 'Selatan' as const, label: 'Sub Selatan (7 Kec.)' },
              ].map((sub) => {
                const active = subRegionFilter === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSubRegionFilter(sub.id)}
                    className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                      active
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-white text-[#18181B] border border-[#D4D4D8] hover:border-[#EA580C]'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>

            <span className="text-[13px] text-[#52525B]">
              Pilih kecamatan untuk melihat rincian program & 8 ashnaf
            </span>
          </div>

          <div ref={districtBoardRef}>
            {/* Horizontal Scroll Track Header Controls */}
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="flex items-center gap-3 flex-1">
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B] whitespace-nowrap">
                  Trek Horizontal ({filteredDistricts.length} Kec.)
                </span>
                <div className="h-[3px] flex-1 max-w-[180px] rounded-full bg-[#E4E4E7] overflow-hidden">
                  <div
                    className="h-full bg-[#EA580C] transition-all duration-150"
                    style={{ width: `${Math.max(18, trackScrollPct)}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeDistrictTrack(-1)}
                  aria-label="Geser daftar kecamatan ke kiri"
                  className="w-8 h-8 rounded-full border border-[#D4D4D8] bg-white text-[#18181B] flex items-center justify-center hover:border-[#EA580C] focus-ring"
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  onClick={() => nudgeDistrictTrack(1)}
                  aria-label="Geser daftar kecamatan ke kanan"
                  className="w-8 h-8 rounded-full border border-[#D4D4D8] bg-white text-[#18181B] flex items-center justify-center hover:border-[#EA580C] focus-ring"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            <div
              ref={districtTrackRef}
              onScroll={handleTrackScroll}
              role="tablist"
              aria-label="Daftar Kecamatan Kabupaten Pemalang"
              className="horizontal-track flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3"
            >
              {filteredDistricts.map((dist, idx) => {
                const isSelected = dist.id === activeDistrict.id;
                const animatedBarHeight = districtBoardInView ? dist.allocationShare : 0;

                return (
                  <button
                    key={dist.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onPointerMove={handleSpotlightMove}
                    onClick={() => setSelectedDistrictId(dist.id)}
                    className={`spotlight-card snap-start shrink-0 w-[148px] sm:w-[162px] rounded-[12px] border py-4 px-3.5 flex flex-col items-center justify-between text-center transition-all duration-200 focus-ring ${
                      isSelected
                        ? 'bg-[#18120E] text-white border-[#18120E] -translate-y-0.5 shadow-md'
                        : 'bg-white text-[#18181B] border-[#E4E4E7] hover:border-[#EA580C]'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[12px] font-bold tabular-nums">
                      <span className={isSelected ? 'text-white/60' : 'text-[#71717A]'}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{dist.allocationShare}%</span>
                    </div>

                    <div
                      className="my-3 w-[20px] h-[56px] rounded-[3px] flex items-end overflow-hidden"
                      style={{
                        backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.16)' : '#F4F4F5',
                      }}
                    >
                      <div
                        className="w-full rounded-[3px] transition-all duration-500"
                        style={{
                          height: `${animatedBarHeight}%`,
                          backgroundColor: isSelected ? '#FDBA74' : '#EA580C',
                        }}
                      />
                    </div>

                    <div className="font-bebas text-[19px] leading-tight break-words max-w-full">
                      {dist.name}
                    </div>

                    <div className={`text-[12px] mt-0.5 tabular-nums ${isSelected ? 'text-white/75' : 'text-[#52525B]'}`}>
                      {dist.subRegion} · {dist.mustahikCount} jiwa
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              key={activeDistrict.id}
              onPointerMove={handleSpotlightMove}
              className="spotlight-card modal-morph-in mt-6 rounded-[14px] bg-white border border-[#E4E4E7] p-6 sm:p-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#E4E4E7]">
                <div className="lg:col-span-6">
                  <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    Sub-Wilayah {activeDistrict.subRegion} · Kabupaten Pemalang
                  </div>
                  <h3 className="font-bebas text-[34px] sm:text-[42px] text-[#18181B] leading-[1] mt-1.5">
                    Kecamatan {activeDistrict.name}.
                  </h3>
                </div>

                <div className="lg:col-span-6">
                  <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                    Program Unggulan Terlaksana
                  </div>
                  <p className="text-[17px] font-semibold text-[#18181B] mt-1 leading-[1.4]">
                    {activeDistrict.leadProgram}
                  </p>
                  <p className="text-[14px] text-[#52525B] mt-1">
                    Sebaran Ashnaf: {activeDistrict.ashnafBreakdown}
                  </p>
                </div>
              </div>

              <div className="pt-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Dana Tersalurkan</div>
                  <div className="font-bebas text-[28px] text-[#18181B] leading-none mt-1.5 tabular-nums">
                    <SmoothNumber value={activeDistrict.disbursedAmount} formatter={formatRupiah} />
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Penerima Manfaat</div>
                  <div className="font-bebas text-[28px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
                    <SmoothNumber
                      value={activeDistrict.mustahikCount}
                      formatter={(v) => `${Math.round(v)} Mustahik`}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Partisipasi Muzakki</div>
                  <div className="font-bebas text-[28px] text-[#18181B] leading-none mt-1.5 tabular-nums">
                    <SmoothNumber
                      value={activeDistrict.muzakkiCount}
                      formatter={(v) => `${Math.round(v)} Muzakki`}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Capaian Target</div>
                  <div className="font-bebas text-[28px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
                    <SmoothNumber
                      value={activeDistrict.allocationShare}
                      formatter={(v) => `${Math.round(v)}%`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#18120E] text-white pt-16 pb-12">
        <div className="px-[var(--gutter)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
            <div className="lg:col-span-4 space-y-4">
              <LazismuPemalangLogo variant="light" />
              <p className="text-[15px] leading-[1.6] text-white/75 max-w-[36ch]">
                Lembaga Amil Zakat Infaq dan Shadaqah Muhammadiyah Kabupaten Pemalang. Mengelola dana umat secara transparan dan tepat sasaran di empat belas kecamatan.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-3">
                  Pilar Sistem
                </h4>
                <ul className="space-y-2 text-[14px] text-white/80">
                  <li><a href="#penghimpunan" className="hover:text-white">01 · Penghimpunan</a></li>
                  <li><a href="#prioritas-saw" className="hover:text-white">02 · Prioritas SAW</a></li>
                  <li><a href="#penyaluran" className="hover:text-white">03 · Penyaluran Amil</a></li>
                  <li><a href="#pemalang" className="hover:text-white">04 · Sebaran Pemalang</a></li>
                </ul>
              </div>

              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-3">
                  Akses Cepat
                </h4>
                <ul className="space-y-2 text-[14px] text-white/80">
                  <li>
                    <button type="button" onClick={() => setActiveOverlayView('portal')} className="hover:text-white">
                      Portal Muzakki
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveOverlayView('verify')} className="hover:text-white">
                      Verifikasi BSZ
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4">
              <h4 className="font-bebas text-[26px] text-white leading-tight">
                Cek Keaslian Bukti Setor Zakat.
              </h4>
              <p className="text-[14px] text-white/75 mt-1.5 mb-4">
                Masukkan nomor seri BSZ yang tertera pada bukti setor atau hasil pindai QR.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setActiveOverlayView('verify');
                }}
              >
                <label htmlFor="footer-bsz-serial" className="sr-only">
                  Nomor Seri Bukti Setor Zakat
                </label>
                <div className="flex gap-2">
                  <input
                    id="footer-bsz-serial"
                    type="text"
                    value={verifySerialInput}
                    onChange={(e) => setVerifySerialInput(e.target.value)}
                    placeholder="BSZ-PML-2026-00142"
                    className="flex-1 h-[44px] rounded-[10px] bg-white/10 border border-white/25 px-3.5 text-[14px] font-medium text-white placeholder:text-white/50 focus:outline-none focus:border-[#FDBA74]"
                  />
                  <button
                    type="submit"
                    className="h-[44px] px-5 rounded-[10px] bg-[#EA580C] text-white text-[14px] font-semibold shrink-0 hover:bg-[#C2410C] transition-colors focus-ring-dark"
                  >
                    Verifikasi
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[14px] text-white/70">
            <div>© 2026 SiZakatMu · Lazismu Kabupaten Pemalang.</div>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 text-[14px] font-semibold text-white hover:text-[#FDBA74] transition-colors focus-ring-dark"
            >
              <span>Kembali ke atas</span>
              <IconArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* TOAST */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-[10px] bg-[#18120E] text-white text-[13px] font-medium shadow-xl border border-white/15"
        >
          {toastMessage}
        </div>
      )}

      {/* MODAL DETAIL DOKUMENTASI */}
      {selectedMomentModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMomentModal.title}
          onClick={() => setSelectedMomentModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18120E]/80"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-morph-in w-full max-w-xl overflow-hidden rounded-[14px] bg-white text-[#18181B] shadow-2xl"
          >
            <div className="relative h-56 sm:h-64 bg-[#18120E]">
              <img
                src={selectedMomentModal.image}
                alt={selectedMomentModal.title}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(to top, rgba(24,18,14,0.85), rgba(24,18,14,0.15))',
                }}
              />
              <button
                type="button"
                onClick={() => setSelectedMomentModal(null)}
                aria-label="Tutup cerita penyaluran"
                className="absolute top-4 right-4 w-[40px] h-[40px] rounded-[10px] bg-white/95 text-[#18181B] flex items-center justify-center hover:bg-white focus-ring"
              >
                <IconClose />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="text-[12px] font-bold uppercase text-[#FDBA74]">
                  {selectedMomentModal.code} · {selectedMomentModal.ashnaf}
                </div>
                <h3 className="font-bebas text-[28px] leading-tight mt-1">
                  {selectedMomentModal.title}
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#E4E4E7]">
                <div>
                  <div className="text-[12px] font-bold uppercase text-[#52525B]">Realisasi Dana</div>
                  <div className="font-bebas text-[26px] text-[#EA580C] leading-none mt-1">
                    {selectedMomentModal.amount}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-bold uppercase text-[#52525B]">Cakupan Penerima</div>
                  <div className="text-[15px] font-semibold text-[#18181B] mt-1">
                    {selectedMomentModal.beneficiariesCount}
                  </div>
                </div>
              </div>

              <p className="text-[15px] leading-[1.6] text-[#18181B]">
                {selectedMomentModal.description}
              </p>
              <p className="text-[14px] leading-[1.6] text-[#52525B] bg-[#F8F9FA] p-4 rounded-[10px]">
                {selectedMomentModal.fieldNote}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <a
                  href="#pemalang"
                  onClick={() => {
                    setSubRegionFilter(selectedMomentModal.targetSubRegion);
                    setSelectedMomentModal(null);
                  }}
                  className="h-[40px] px-5 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold inline-flex items-center hover:bg-[#C2410C] transition-colors focus-ring"
                >
                  Filter Sub-{selectedMomentModal.targetSubRegion}
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedMomentModal(null)}
                  className="text-[14px] font-semibold text-[#52525B] hover:text-[#18181B]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL VERIFIKASI BSZ & PORTAL MUZAKKI */}
      {activeOverlayView && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            activeOverlayView === 'verify'
              ? 'Verifikasi Keaslian BSZ'
              : 'Portal Muzakki SiZakatMu'
          }
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18120E]/80"
        >
          <div className="modal-morph-in w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[14px] bg-white text-[#18181B] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveOverlayView('verify')}
                  className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors ${
                    activeOverlayView === 'verify'
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#F4F4F5] text-[#18181B]'
                  }`}
                >
                  Verifikasi BSZ QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOverlayView('portal')}
                  className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors ${
                    activeOverlayView === 'portal'
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#F4F4F5] text-[#18181B]'
                  }`}
                >
                  Portal Muzakki ({bszRecords.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveOverlayView(null)}
                aria-label="Tutup jendela"
                className="w-[40px] h-[40px] rounded-[10px] border border-[#E4E4E7] bg-white flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] focus-ring"
              >
                <IconClose />
              </button>
            </div>

            {activeOverlayView === 'verify' && (
              <div className="mt-6">
                <div className="text-[12px] font-bold uppercase text-[#EA580C]">
                  Otentikasi Dokumen Zakat
                </div>
                <h3 className="font-bebas text-[28px] text-[#18181B] leading-tight mt-1">
                  Verifikasi Keaslian Bukti Setor Zakat.
                </h3>

                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <label htmlFor="modal-bsz-input" className="sr-only">
                    Nomor Seri BSZ
                  </label>
                  <input
                    id="modal-bsz-input"
                    type="text"
                    value={verifySerialInput}
                    onChange={(e) => setVerifySerialInput(e.target.value)}
                    placeholder="Masukkan nomor seri BSZ..."
                    className="flex-1 h-[46px] px-3.5 rounded-[10px] bg-[#F8F9FA] border border-[#D4D4D8] text-[15px] font-semibold text-[#18181B] focus-ring"
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {bszRecords.slice(0, 2).map((r) => (
                      <button
                        key={r.serial}
                        type="button"
                        onClick={() => setVerifySerialInput(r.serial)}
                        className="h-[46px] px-3.5 rounded-[10px] bg-[#F4F4F5] border border-[#E4E4E7] text-[12px] font-semibold text-[#18181B]"
                      >
                        {r.serial}
                      </button>
                    ))}
                  </div>
                </div>

                {verifiedBszResult ? (
                  <div className="mt-6 p-5 rounded-[12px] bg-[#FFF7ED] border border-[#FDBA74] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#EA580C] text-white text-[12px] font-bold uppercase">
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>Terverifikasi Sah · Lazismu Pemalang</span>
                      </div>
                      <div className="font-bebas text-[24px] text-[#18181B]">
                        {verifiedBszResult.serial}
                      </div>
                      <div className="text-[14px] text-[#3F3F46] space-y-1">
                        <p>
                          Muzakki: <strong>{verifiedBszResult.muzakkiName}</strong> ({verifiedBszResult.district})
                        </p>
                        <p>
                          Nominal: <strong>{verifiedBszResult.zakatType} · {formatRupiah(verifiedBszResult.amount)}</strong>
                        </p>
                        <p>
                          Status: <strong className="text-[#EA580C]">{verifiedBszResult.status}</strong>, {verifiedBszResult.allocatedTo}
                        </p>
                      </div>
                    </div>

                    <DeterministicQrSvg serial={verifiedBszResult.serial} />
                  </div>
                ) : (
                  <div className="mt-6 p-5 rounded-[12px] bg-[#FFF7ED] border border-[#FFEDD5] text-[14px] text-[#C2410C]">
                    Nomor seri <strong>{verifySerialInput || '(kosong)'}</strong> tidak ditemukan dalam register BSZ aktif.
                  </div>
                )}
              </div>
            )}

            {activeOverlayView === 'portal' && (
              <div className="mt-6">
                <div className="text-[12px] font-bold uppercase text-[#EA580C]">
                  Pelacakan Amanah Dana Muzakki
                </div>
                <h3 className="font-bebas text-[28px] text-[#18181B] leading-tight mt-1">
                  Riwayat Zakat & Status Penyaluran.
                </h3>

                <div className="mt-5 overflow-hidden rounded-[8px] border border-[#E4E4E7]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
                      <thead>
                        <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                          <th scope="col" className="py-3 px-4">Nomor Seri BSZ</th>
                          <th scope="col" className="py-3 px-4">Muzakki & Nominal</th>
                          <th scope="col" className="py-3 px-4 text-center">Status</th>
                          <th scope="col" className="py-3 px-4 text-right">Dokumen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                        {bszRecords.map((rec) => (
                          <tr key={rec.serial} className="hover:bg-[#F8F9FA]">
                            <td className="py-3.5 px-4">
                              <div className="font-bebas text-[18px] text-[#18181B]">{rec.serial}</div>
                              <div className="text-[12px] text-[#71717A]">{rec.date}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#18181B]">{rec.muzakkiName}</div>
                              <div className="text-[13px] text-[#52525B]">
                                {rec.zakatType} · <strong>{formatRupiah(rec.amount)}</strong>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-[6px] text-[12px] font-bold ${
                                  rec.status === 'Tersalurkan'
                                    ? 'bg-[#FFEDD5] text-[#EA580C]'
                                    : 'bg-[#F4F4F5] text-[#3F3F46]'
                                }`}
                              >
                                {rec.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setVerifySerialInput(rec.serial);
                                  setActiveOverlayView('verify');
                                }}
                                className="h-[34px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[13px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                              >
                                Lihat BSZ QR
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
