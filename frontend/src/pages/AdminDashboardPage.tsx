import React, { useEffect, useMemo, useState } from 'react';
import {
  type ApiAdminDistribution,
  type ApiDistrictItem,
  type ApiMustahikRow,
  type ApiStoryItem,
  type AuthUser,
  backendApi,
  setAdminToken,
} from '../lib/api';

const ASHNAF_OPTIONS = [
  'Fakir',
  'Miskin',
  'Amil',
  'Muallaf',
  'Riqab',
  'Gharimin',
  'Fisabilillah',
  'Ibnu Sabil',
] as const;

const PRESET_STORY_IMAGES = [
  { label: 'Penyaluran Zakat Fitrah', url: '/assets/images/lazismu-zakat-fitrah.jpg' },
  { label: 'Kado Ramadhan Pelosok', url: '/assets/images/lazismu-kado-ramadhan.jpg' },
  { label: 'Penyerahan Program & Modal', url: '/assets/images/lazismu-penyerahan-program.jpg' },
  { label: 'Distribusi Pangan & Qurban', url: '/assets/images/lazismu-qurban.jpg' },
  { label: 'Relawan Kampanye Zakat', url: '/assets/images/lazismu-relawan-ramadhan.jpg' },
];

interface AdminDashboardPageProps {
  authUser: AuthUser | null;
  onAuthChange: (user: AuthUser | null) => void;
  districts: ApiDistrictItem[];
  stories: ApiStoryItem[];
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (path: string) => void;
  onToast: (msg: string) => void;
  formatRupiah: (val: number) => string;
  formatNumber: (val: number) => string;
}

const AdminNumericInput: React.FC<{
  id: string;
  value: number;
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
}> = ({ id, value, onChange, placeholder = '0', className = '' }) => (
  <input
    id={id}
    type="text"
    inputMode="numeric"
    placeholder={placeholder}
    value={value > 0 ? value.toLocaleString('id-ID') : ''}
    onChange={(e) => {
      const digits = e.target.value.replace(/\D/g, '');
      onChange(digits ? Number(digits) : 0);
    }}
    className={className}
  />
);

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  authUser,
  onAuthChange,
  districts,
  stories,
  onRefreshPublicData,
  onNavigate,
  onToast,
  formatRupiah,
  formatNumber,
}) => {
  const [activeTab, setActiveTab] = useState<'spk' | 'mustahik' | 'penyaluran' | 'dokumentasi'>('spk');

  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Admin Protected Data State
  const [mustahikRows, setMustahikRows] = useState<ApiMustahikRow[]>([]);
  const [distributions, setDistributions] = useState<ApiAdminDistribution[]>([]);
  const [weights, setWeights] = useState({ c1: 30, c2: 20, c3: 20, c4: 15, c5: 15 });
  const [sawViewTab, setSawViewTab] = useState<'ranking' | 'matrix_x' | 'matrix_r'>('ranking');
  const [inspectedId, setInspectedId] = useState<string>('');
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);
  const [isSavingWeights, setIsSavingWeights] = useState(false);

  // Mustahik CRUD State
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mFullName, setMFullName] = useState('');
  const [mDistrictSlug, setMDistrictSlug] = useState(districts[0]?.id || 'belik');
  const [mAshnaf, setMAshnaf] = useState<string>('Fakir');
  const [mGrant, setMGrant] = useState(1250000);
  const [mC1, setMC1] = useState(500000);
  const [mC2, setMC2] = useState(4);
  const [mC3, setMC3] = useState(2);
  const [mC4, setMC4] = useState(4);
  const [mC5, setMC5] = useState(5);
  const [isSavingMustahik, setIsSavingMustahik] = useState(false);

  // Amil Handover State
  const [selectedMustahikCode, setSelectedMustahikCode] = useState('');
  const [amilNote, setAmilNote] = useState(
    'Santunan tunai & paket sembako diserahkan langsung di kediaman mustahik oleh Amil Lazismu Pemalang.'
  );
  const [isConfirmingDist, setIsConfirmingDist] = useState(false);

  // Story CRUD State
  const [editingStoryId, setEditingStoryId] = useState<number | null>(null);
  const [sTitle, setSTitle] = useState('');
  const [sAshnaf, setSAshnaf] = useState('Fakir & Miskin');
  const [sRegion, setSRegion] = useState('Belik · Watukumpul');
  const [sSubRegion, setSSubRegion] = useState<'Timur' | 'Tengah' | 'Selatan'>('Selatan');
  const [sAmount, setSAmount] = useState('Rp 15,0 Jt');
  const [sBeneficiaries, setSBeneficiaries] = useState('45 Keluarga Penerima');
  const [sDescription, setSDescription] = useState('');
  const [sFieldNote, setSFieldNote] = useState('');
  const [sImageUrl, setSImageUrl] = useState('/assets/images/lazismu-penyerahan-program.jpg');
  const [sImageFile, setSImageFile] = useState<File | null>(null);
  const [sImagePreview, setSImagePreview] = useState<string | null>(null);
  const [isSavingStory, setIsSavingStory] = useState(false);

  const loadAdminWorkspace = async () => {
    setIsLoadingAdmin(true);
    const [spkRes, distRes] = await Promise.all([
      backendApi.getSpkEvaluate(),
      backendApi.getDistributions(),
    ]);
    if (spkRes?.data) {
      setMustahikRows(spkRes.data.ranked);
      if (spkRes.data.raw_weights) {
        setWeights({
          c1: Math.round(spkRes.data.raw_weights.c1),
          c2: Math.round(spkRes.data.raw_weights.c2),
          c3: Math.round(spkRes.data.raw_weights.c3),
          c4: Math.round(spkRes.data.raw_weights.c4),
          c5: Math.round(spkRes.data.raw_weights.c5),
        });
      }
      if (!inspectedId && spkRes.data.ranked[0]) {
        setInspectedId(spkRes.data.ranked[0].id);
      }
    }
    if (distRes?.data) {
      setDistributions(distRes.data);
    }
    setIsLoadingAdmin(false);
  };

  useEffect(() => {
    if (authUser && (authUser.role === 'admin' || authUser.role === 'amil')) {
      loadAdminWorkspace();
    }
  }, [authUser]);

  // Client-side instant SAW calculation whenever sliders change inside Admin
  const sawResults = useMemo(() => {
    const totalWeight = weights.c1 + weights.c2 + weights.c3 + weights.c4 + weights.c5 || 1;
    const normW = {
      c1: weights.c1 / totalWeight,
      c2: weights.c2 / totalWeight,
      c3: weights.c3 / totalWeight,
      c4: weights.c4 / totalWeight,
      c5: weights.c5 / totalWeight,
    };

    if (mustahikRows.length === 0) {
      return { totalWeight, normW, ranked: [] as (ApiMustahikRow & { r: { r1: number; r2: number; r3: number; r4: number; r5: number }; preferenceV: number })[] };
    }

    const minC1 = Math.max(1, Math.min(...mustahikRows.map((m) => m.c1_income)));
    const maxC2 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c2_dependents)));
    const minC3 = Math.max(1, Math.min(...mustahikRows.map((m) => m.c3_house)));
    const maxC4 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c4_vulnerable)));
    const maxC5 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c5_urgency)));

    const ranked = mustahikRows
      .map((m) => {
        const r1 = minC1 / Math.max(1, m.c1_income);
        const r2 = m.c2_dependents / maxC2;
        const r3 = minC3 / Math.max(1, m.c3_house);
        const r4 = m.c4_vulnerable / maxC4;
        const r5 = m.c5_urgency / maxC5;
        const preferenceV =
          normW.c1 * r1 + normW.c2 * r2 + normW.c3 * r3 + normW.c4 * r4 + normW.c5 * r5;
        return {
          ...m,
          r: { r1, r2, r3, r4, r5 },
          preferenceV,
        };
      })
      .sort((a, b) => b.preferenceV - a.preferenceV);

    return { totalWeight, normW, ranked };
  }, [mustahikRows, weights]);

  const inspectedMustahik = useMemo(
    () => sawResults.ranked.find((m) => m.id === inspectedId) || sawResults.ranked[0],
    [sawResults.ranked, inspectedId]
  );

  const pendingMustahik = useMemo(
    () => sawResults.ranked.filter((m) => m.status === 'Siap Salur'),
    [sawResults.ranked]
  );

  useEffect(() => {
    if (
      pendingMustahik.length > 0 &&
      !pendingMustahik.some((m) => m.id === selectedMustahikCode)
    ) {
      setSelectedMustahikCode(pendingMustahik[0].id);
    }
  }, [pendingMustahik, selectedMustahikCode]);

  const filteredMustahik = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sawResults.ranked;
    return sawResults.ranked.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q) ||
        m.ashnaf.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
    );
  }, [sawResults.ranked, searchQuery]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const res = await backendApi.loginAdmin(email.trim(), password);
    if (res?.data?.token && res.data.user) {
      setAdminToken(res.data.token);
      onAuthChange(res.data.user);
      setIsLoggingIn(false);
      onToast(`Selamat datang, ${res.data.user.name}.`);
      return;
    }

    setIsLoggingIn(false);
    setLoginError(
      'Login gagal. Pastikan server Laravel (php artisan serve) aktif dan kredensial Admin/Amil benar.'
    );
  };

  const handleLogout = async () => {
    await backendApi.logoutAdmin();
    setAdminToken(null);
    onAuthChange(null);
    setMustahikRows([]);
    setDistributions([]);
    onToast('Anda telah keluar dari halaman Admin.');
  };

  const applyWeightPreset = (preset: 'standard' | 'vulnerable' | 'economy') => {
    if (preset === 'standard') {
      setWeights({ c1: 30, c2: 20, c3: 20, c4: 15, c5: 15 });
    } else if (preset === 'vulnerable') {
      setWeights({ c1: 20, c2: 20, c3: 15, c4: 30, c5: 15 });
    } else {
      setWeights({ c1: 40, c2: 25, c3: 15, c4: 10, c5: 10 });
    }
  };

  const handleSaveWeights = async () => {
    setIsSavingWeights(true);
    const res = await backendApi.updateCriteriaWeights(weights);
    setIsSavingWeights(false);
    if (res?.status === 'ok') {
      if (res.data?.ranked) setMustahikRows(res.data.ranked);
      onToast('Bobot permanen SPK SAW berhasil disimpan ke database.');
    } else {
      onToast('Gagal menyimpan bobot. Pastikan server backend aktif.');
    }
  };

  const resetMustahikForm = () => {
    setEditingCode(null);
    setMFullName('');
    setMDistrictSlug(districts[0]?.id || 'belik');
    setMAshnaf('Fakir');
    setMGrant(1250000);
    setMC1(500000);
    setMC2(4);
    setMC3(2);
    setMC4(4);
    setMC5(5);
  };

  const handleStartEditMustahik = (row: ApiMustahikRow) => {
    setEditingCode(row.id);
    setMFullName(row.name);
    setMDistrictSlug(row.districtId);
    setMAshnaf(row.ashnaf);
    setMGrant(row.recommendedGrant);
    setMC1(row.c1_income);
    setMC2(row.c2_dependents);
    setMC3(row.c3_house);
    setMC4(row.c4_vulnerable);
    setMC5(row.c5_urgency);
    setActiveTab('mustahik');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveMustahik = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mFullName.trim()) {
      onToast('Mohon isi nama lengkap mustahik.');
      return;
    }
    setIsSavingMustahik(true);
    const payload = {
      full_name: mFullName.trim(),
      district_slug: mDistrictSlug,
      ashnaf_category: mAshnaf,
      recommended_grant: Math.max(100000, mGrant),
      c1_income: Math.max(50000, mC1),
      c2_dependents: Math.max(1, mC2),
      c3_house: Math.min(5, Math.max(1, mC3)),
      c4_vulnerable: Math.min(5, Math.max(1, mC4)),
      c5_urgency: Math.min(5, Math.max(1, mC5)),
    };

    const res = editingCode
      ? await backendApi.updateMustahik(editingCode, payload)
      : await backendApi.createMustahik(payload);

    setIsSavingMustahik(false);
    if (res?.status === 'ok') {
      if (res.data?.spk?.ranked) setMustahikRows(res.data.spk.ranked);
      await onRefreshPublicData();
      resetMustahikForm();
      onToast(res.message);
    } else {
      onToast('Gagal menyimpan data mustahik. Pastikan server Laravel aktif.');
    }
  };

  const handleDeleteMustahik = async (row: ApiMustahikRow) => {
    const ok = window.confirm(`Hapus data mustahik "${row.name}" (${row.id})? Statistik kecamatan juga akan diperbarui.`);
    if (!ok) return;
    const res = await backendApi.deleteMustahik(row.id);
    if (res?.status === 'ok') {
      if (res.data?.spk?.ranked) setMustahikRows(res.data.spk.ranked);
      await loadAdminWorkspace();
      await onRefreshPublicData();
      onToast(res.message);
    } else {
      onToast('Gagal menghapus data mustahik.');
    }
  };

  const handleConfirmDistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMustahikCode) return;
    setIsConfirmingDist(true);
    const res = await backendApi.confirmDistribution({
      mustahik_code: selectedMustahikCode,
      field_note: amilNote.trim() || 'Tersalurkan oleh Amil Lapangan Lazismu Pemalang.',
    });
    setIsConfirmingDist(false);
    if (res?.status === 'ok') {
      await loadAdminWorkspace();
      await onRefreshPublicData();
      onToast(res.message);
    } else {
      onToast('Gagal mengonfirmasi penyaluran.');
    }
  };

  const handleRevertDistribution = async (dist: ApiAdminDistribution) => {
    const ok = window.confirm(
      `Batalkan catatan penyaluran untuk "${dist.mustahikName}" sebesar ${formatRupiah(dist.amount)}? Status mustahik akan kembali ke Siap Salur dan angka 14 Kecamatan & ACR langsung dikurangi.`
    );
    if (!ok) return;
    const res = await backendApi.revertDistribution(dist.id);
    if (res?.status === 'ok') {
      await loadAdminWorkspace();
      await onRefreshPublicData();
      onToast(res.message);
    } else {
      onToast('Gagal membatalkan penyaluran.');
    }
  };

  const resetStoryForm = () => {
    setEditingStoryId(null);
    setSTitle('');
    setSAshnaf('Fakir & Miskin');
    setSRegion('Belik · Watukumpul');
    setSSubRegion('Selatan');
    setSAmount('Rp 15,0 Jt');
    setSBeneficiaries('45 Keluarga Penerima');
    setSDescription('');
    setSFieldNote('');
    setSImageUrl('/assets/images/lazismu-penyerahan-program.jpg');
    setSImageFile(null);
    setSImagePreview(null);
  };

  const handleStartEditStory = (story: ApiStoryItem) => {
    if (!story.id) return;
    setEditingStoryId(story.id);
    setSTitle(story.title);
    setSAshnaf(story.ashnaf);
    setSRegion(story.region);
    setSSubRegion(story.targetSubRegion);
    setSAmount(story.amount);
    setSBeneficiaries(story.beneficiariesCount);
    setSDescription(story.description);
    setSFieldNote(story.fieldNote);
    setSImageUrl(story.image);
    setSImageFile(null);
    setSImagePreview(story.image);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSImageFile(file);
    if (file) {
      setSImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sTitle.trim() || !sDescription.trim()) {
      onToast('Mohon lengkapi judul dan deskripsi dokumentasi penyaluran.');
      return;
    }

    setIsSavingStory(true);
    const fd = new FormData();
    fd.append('title', sTitle.trim());
    fd.append('ashnaf', sAshnaf.trim());
    fd.append('region', sRegion.trim());
    fd.append('target_sub_region', sSubRegion);
    fd.append('amount_label', sAmount.trim());
    fd.append('beneficiaries_count', sBeneficiaries.trim());
    fd.append('description', sDescription.trim());
    fd.append('field_note', sFieldNote.trim() || sDescription.trim());
    if (sImageFile) {
      fd.append('image_file', sImageFile);
    } else {
      fd.append('image_url', sImageUrl);
    }

    const res = editingStoryId
      ? await backendApi.updateStory(editingStoryId, fd)
      : await backendApi.createStory(fd);

    setIsSavingStory(false);
    if (res?.status === 'ok') {
      await onRefreshPublicData();
      resetStoryForm();
      onToast(res.message);
    } else {
      onToast('Gagal menyimpan dokumentasi penyaluran. Pastikan server backend aktif.');
    }
  };

  const handleDeleteStory = async (story: ApiStoryItem) => {
    if (!story.id) return;
    const ok = window.confirm(`Hapus dokumentasi "${story.title}" dari laman publik?`);
    if (!ok) return;
    const res = await backendApi.deleteStory(story.id);
    if (res?.status === 'ok') {
      await onRefreshPublicData();
      onToast(res.message);
    } else {
      onToast('Gagal menghapus dokumentasi.');
    }
  };

  // =========================================================================
  // LOGIN GATE SCREEN (/admin when unauthenticated)
  // =========================================================================
  if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'amil')) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] font-figtree flex flex-col">
        <header className="bg-[#18120E] text-white border-b border-white/15">
          <div className="px-[var(--gutter)] h-[68px] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-bebas text-[24px] tracking-wide text-[#FDBA74]">
                SiZakatMu · Admin & Amil
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="h-[38px] px-4 rounded-full border border-white/25 text-[13px] font-semibold text-white hover:bg-white/10 transition-colors focus-ring-dark"
            >
              ← Kembali ke Beranda Publik
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg rounded-[16px] bg-white border border-[#E4E4E7] p-7 sm:p-9 shadow-sm">
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Ruang Kerja Khusus Petugas · Rahasia Mustahik Terjaga
            </div>
            <h1 className="font-bebas text-[36px] text-[#18181B] leading-none mt-1.5">
              Masuk Halaman Admin & Amil.
            </h1>
            <p className="text-[15px] text-[#52525B] leading-[1.6] mt-3">
              Data identitas calon mustahik, perhitungan peringkat <strong>SPK SAW (C1–C5)</strong>, eksekusi penyaluran, dan manajemen dokumentasi penyaluran hanya dapat diakses oleh petugas resmi Lazismu Kabupaten Pemalang agar menjaga martabat serta privasi penerima zakat.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="page-admin-email" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                  Email Petugas Lazismu
                </label>
                <input
                  id="page-admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@lazismupemalang.org"
                  className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[15px] focus-ring"
                />
              </div>

              <div>
                <label htmlFor="page-admin-pass" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                  Kata Sandi
                </label>
                <input
                  id="page-admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[15px] focus-ring"
                />
              </div>

              {loginError && (
                <p role="alert" className="text-[13px] font-semibold text-[#C2410C]">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full h-[46px] rounded-full bg-[#EA580C] text-white text-[15px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 transition-colors focus-ring"
              >
                {isLoggingIn ? 'Memverifikasi Kredensial...' : 'Masuk ke Ruang Kerja Admin'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E4E4E7]">
              <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B] mb-2.5">
                Isi Cepat Akun Demo (Bimbingan & Expo)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@lazismupemalang.org');
                    setPassword('lazismu2026');
                  }}
                  className="h-[38px] px-3 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[13px] font-semibold text-[#C2410C] hover:bg-[#FFEDD5] focus-ring"
                >
                  Isi Akun Admin Zakat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('amil@lazismupemalang.org');
                    setPassword('lazismu2026');
                  }}
                  className="h-[38px] px-3 rounded-[8px] bg-[#F4F4F5] border border-[#D4D4D8] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] focus-ring"
                >
                  Isi Akun Amil Lapangan
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED FULL ADMIN WORKSPACE (/admin)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] font-figtree">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#18120E] text-white border-b border-white/15">
        <div className="px-[var(--gutter)] h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-[6px] bg-[#EA580C] text-[11px] font-bold uppercase tracking-wider">
              {authUser.role}
            </span>
            <div>
              <div className="font-bebas text-[22px] leading-none tracking-wide text-white">
                Ruang Kerja Admin & SPK SAW
              </div>
              <div className="text-[12px] text-white/70 hidden sm:block">
                {authUser.name} · Lazismu Kabupaten Pemalang
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/pemalang')}
              className="hidden sm:inline-flex items-center h-[36px] px-3.5 rounded-full border border-white/25 text-[13px] font-semibold text-white/90 hover:bg-white/10 focus-ring-dark"
            >
              Lihat 14 Kecamatan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="h-[36px] px-3.5 rounded-full border border-white/25 text-[13px] font-semibold text-white/90 hover:bg-white/10 focus-ring-dark"
            >
              Beranda Publik
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="h-[36px] px-3.5 rounded-full bg-white text-[#18181B] text-[13px] font-semibold hover:bg-[#FFF7ED] focus-ring-dark"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-[var(--gutter)] bg-[#241A14] border-t border-white/10 overflow-x-auto">
          <div role="tablist" className="flex items-center gap-2 py-2.5">
            {[
              { id: 'spk' as const, label: '01 · Prioritas SPK SAW' },
              { id: 'mustahik' as const, label: `02 · Data Mustahik (${mustahikRows.length})` },
              { id: 'penyaluran' as const, label: `03 · Penyaluran Amil (${pendingMustahik.length} Antre)` },
              { id: 'dokumentasi' as const, label: `04 · Dokumentasi Penyaluran (${stories.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-[36px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors focus-ring-dark ${
                  activeTab === tab.id
                    ? 'bg-[#EA580C] text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-[var(--gutter)] py-8 sm:py-10 space-y-8">
        {isLoadingAdmin && (
          <div className="p-4 rounded-[10px] bg-[#FFF7ED] border border-[#FDBA74] text-[14px] font-semibold text-[#C2410C]">
            Memuat data rahasia mustahik & evaluasi SPK SAW dari server...
          </div>
        )}

        {/* ================================================================
            TAB 01: SPK SAW & SKALA PRIORITAS (KHUSUS ADMIN)
        ================================================================ */}
        {activeTab === 'spk' && (
          <div className="space-y-6">
            <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    Decision Support System · Simple Additive Weighting (SAW)
                  </div>
                  <h2 className="font-bebas text-[30px] text-[#18181B] leading-none mt-1">
                    Pengaturan Bobot Kriteria & Pemeringkatan Mustahik
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'standard' as const, label: 'Standar Lazismu' },
                    { id: 'vulnerable' as const, label: 'Prioritas Rentan' },
                    { id: 'economy' as const, label: 'Kerentanan Ekonomi' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyWeightPreset(p.id)}
                      className="h-[34px] px-3.5 rounded-[8px] bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] focus-ring"
                    >
                      {p.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={isSavingWeights}
                    onClick={handleSaveWeights}
                    className="h-[36px] px-4 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 focus-ring"
                  >
                    {isSavingWeights ? 'Menyimpan...' : 'Simpan Bobot Permanen'}
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                {[
                  { key: 'c1' as const, code: 'C1', name: 'Penghasilan', type: 'Cost' },
                  { key: 'c2' as const, code: 'C2', name: 'Tanggungan', type: 'Benefit' },
                  { key: 'c3' as const, code: 'C3', name: 'Kondisi Rumah', type: 'Cost' },
                  { key: 'c4' as const, code: 'C4', name: 'Rentan', type: 'Benefit' },
                  { key: 'c5' as const, code: 'C5', name: 'Urgensi', type: 'Benefit' },
                ].map((crit) => {
                  const effectivePct = Math.round(sawResults.normW[crit.key] * 100);
                  return (
                    <div key={crit.key}>
                      <label
                        htmlFor={`admin-slider-${crit.key}`}
                        className="flex items-center justify-between text-[13px] font-semibold text-[#18181B] mb-2"
                      >
                        <span>
                          {crit.code} {crit.name} ({crit.type})
                        </span>
                        <span className="text-[#EA580C] tabular-nums">{effectivePct}%</span>
                      </label>
                      <input
                        id={`admin-slider-${crit.key}`}
                        type="range"
                        min={5}
                        max={60}
                        step={5}
                        value={weights[crit.key]}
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

            {/* Interactive SAW Matrices */}
            <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
                <div role="tablist" className="flex flex-wrap gap-2">
                  {[
                    { id: 'ranking' as const, label: '01 · Peringkat Preferensi (V)' },
                    { id: 'matrix_x' as const, label: '02 · Matriks Keputusan (X)' },
                    { id: 'matrix_r' as const, label: '03 · Matriks Normalisasi (R)' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={sawViewTab === t.id}
                      onClick={() => setSawViewTab(t.id)}
                      className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                        sawViewTab === t.id
                          ? 'bg-[#18120E] text-white'
                          : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <span className="text-[13px] text-[#52525B]">
                  Klik baris mustahik untuk membedah rincian perhitungan skor V
                </span>
              </div>

              {sawViewTab === 'ranking' && (
                <div className="mt-4 overflow-hidden rounded-[10px] border border-[#E4E4E7]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
                      <thead>
                        <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                          <th className="py-3 px-4 text-center">Rank</th>
                          <th className="py-3 px-4">Mustahik & Kecamatan</th>
                          <th className="py-3 px-4">Ashnaf</th>
                          <th className="py-3 px-4 text-right">Rekomendasi</th>
                          <th className="py-3 px-4 text-right">Skor Preferensi (V)</th>
                          <th className="py-3 px-4 text-center">Status</th>
                          <th className="py-3 px-4 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                        {sawResults.ranked.map((item, idx) => {
                          const barWidthPct = Math.min(100, Math.round(item.preferenceV * 100));
                          const isSelected = inspectedMustahik?.id === item.id;
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setInspectedId(item.id)}
                              className={`cursor-pointer hover:bg-[#FFF7ED] ${
                                isSelected ? 'bg-[#FFF7ED]' : ''
                              }`}
                            >
                              <td className="py-3.5 px-4 text-center">
                                <span
                                  className={`inline-flex w-8 h-8 rounded-[8px] items-center justify-center font-bebas text-[18px] ${
                                    idx === 0
                                      ? 'bg-[#EA580C] text-white'
                                      : 'bg-[#F4F4F5] text-[#18181B]'
                                  }`}
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-[#18181B]">{item.name}</div>
                                <div className="text-[12px] text-[#52525B]">
                                  {item.id} · Kec. {item.districtName} · {formatRupiah(item.c1_income)}/bln
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold bg-[#F4F4F5]">
                                  {item.ashnaf}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-semibold">
                                {formatRupiah(item.recommendedGrant)}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="font-bebas text-[20px] leading-none">
                                  {item.preferenceV.toFixed(4)}
                                </div>
                                <div className="mt-1.5 h-[4px] w-full rounded-[2px] bg-[#E4E4E7] overflow-hidden">
                                  <div
                                    className="h-full bg-[#EA580C]"
                                    style={{ width: `${barWidthPct}%` }}
                                  />
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span
                                  className={`px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold ${
                                    item.status === 'Tersalurkan'
                                      ? 'bg-[#FFEDD5] text-[#C2410C]'
                                      : 'bg-[#F4F4F5] text-[#3F3F46]'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                {item.status === 'Siap Salur' && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedMustahikCode(item.id);
                                      setActiveTab('penyaluran');
                                    }}
                                    className="h-[30px] px-3 rounded-full bg-[#18120E] text-white text-[12px] font-semibold hover:bg-[#EA580C]"
                                  >
                                    Salurkan
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {inspectedMustahik && (
                    <div className="border-t border-[#E4E4E7] bg-[#F8F9FA] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[13px]">
                      <div>
                        <span className="font-bold uppercase text-[#EA580C] mr-2">
                          Audit Skor SAW ({inspectedMustahik.name}):
                        </span>
                        <span className="font-mono text-[#18181B]">
                          V = ({sawResults.normW.c1.toFixed(2)}×{inspectedMustahik.r.r1.toFixed(2)}) + (
                          {sawResults.normW.c2.toFixed(2)}×{inspectedMustahik.r.r2.toFixed(2)}) + (
                          {sawResults.normW.c3.toFixed(2)}×{inspectedMustahik.r.r3.toFixed(2)}) + (
                          {sawResults.normW.c4.toFixed(2)}×{inspectedMustahik.r.r4.toFixed(2)}) + (
                          {sawResults.normW.c5.toFixed(2)}×{inspectedMustahik.r.r5.toFixed(2)}) ={' '}
                          <strong>{inspectedMustahik.preferenceV.toFixed(4)}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {sawViewTab === 'matrix_x' && (
                <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#E4E4E7]">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                        <th className="py-3 px-4">Mustahik</th>
                        <th className="py-3 px-4 text-right">C1 Penghasilan (Cost)</th>
                        <th className="py-3 px-4 text-center">C2 Tanggungan (Benefit)</th>
                        <th className="py-3 px-4 text-center">C3 Rumah (Cost)</th>
                        <th className="py-3 px-4 text-center">C4 Rentan (Benefit)</th>
                        <th className="py-3 px-4 text-center">C5 Urgensi (Benefit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                      {sawResults.ranked.map((m) => (
                        <tr key={m.id}>
                          <td className="py-3 px-4 font-semibold">
                            {m.name} <span className="text-[12px] text-[#71717A]">({m.districtName})</span>
                          </td>
                          <td className="py-3 px-4 text-right">{formatRupiah(m.c1_income)}</td>
                          <td className="py-3 px-4 text-center">{m.c2_dependents} jiwa</td>
                          <td className="py-3 px-4 text-center">{m.c3_house} / 5</td>
                          <td className="py-3 px-4 text-center">{m.c4_vulnerable} / 5</td>
                          <td className="py-3 px-4 text-center">{m.c5_urgency} / 5</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sawViewTab === 'matrix_r' && (
                <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#E4E4E7]">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                        <th className="py-3 px-4">Mustahik</th>
                        <th className="py-3 px-4 text-center">R1 (Min/X)</th>
                        <th className="py-3 px-4 text-center">R2 (X/Max)</th>
                        <th className="py-3 px-4 text-center">R3 (Min/X)</th>
                        <th className="py-3 px-4 text-center">R4 (X/Max)</th>
                        <th className="py-3 px-4 text-center">R5 (X/Max)</th>
                        <th className="py-3 px-4 text-right">Preferensi (V)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                      {sawResults.ranked.map((m) => (
                        <tr key={m.id}>
                          <td className="py-3 px-4 font-semibold">{m.name}</td>
                          <td className="py-3 px-4 text-center">{m.r.r1.toFixed(4)}</td>
                          <td className="py-3 px-4 text-center">{m.r.r2.toFixed(4)}</td>
                          <td className="py-3 px-4 text-center">{m.r.r3.toFixed(4)}</td>
                          <td className="py-3 px-4 text-center">{m.r.r4.toFixed(4)}</td>
                          <td className="py-3 px-4 text-center">{m.r.r5.toFixed(4)}</td>
                          <td className="py-3 px-4 text-right font-bold text-[#EA580C]">
                            {m.preferenceV.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 02: KELOLA DATA MUSTAHIK (FULL CRUD)
        ================================================================ */}
        {activeTab === 'mustahik' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveMustahik}
              className="lg:col-span-5 rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    {editingCode ? `Edit Mustahik (${editingCode})` : 'Tambah Calon Mustahik'}
                  </div>
                  <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
                    {editingCode ? 'Perbarui Data & Survei SAW' : 'Input Survei Lapangan'}
                  </h2>
                </div>
                {editingCode && (
                  <button
                    type="button"
                    onClick={resetMustahikForm}
                    className="text-[13px] font-semibold text-[#52525B] hover:text-[#18181B]"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="crud-name" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Nama Lengkap Calon Mustahik
                </label>
                <input
                  id="crud-name"
                  type="text"
                  required
                  value={mFullName}
                  onChange={(e) => setMFullName(e.target.value)}
                  placeholder="Contoh: Ibu Wagirah (68 th)"
                  className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="crud-dist" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Kecamatan Pemalang
                  </label>
                  <select
                    id="crud-dist"
                    value={mDistrictSlug}
                    onChange={(e) => setMDistrictSlug(e.target.value)}
                    className="w-full h-[44px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        Kec. {d.name} (Sub {d.subRegion})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="crud-ashnaf" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Kategori 8 Ashnaf
                  </label>
                  <select
                    id="crud-ashnaf"
                    value={mAshnaf}
                    onChange={(e) => setMAshnaf(e.target.value)}
                    className="w-full h-[44px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
                  >
                    {ASHNAF_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="crud-grant" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Rekomendasi Bantuan (Rp)
                </label>
                <div className="h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] flex items-center bg-white">
                  <span className="text-[13px] font-semibold text-[#71717A] mr-2">Rp</span>
                  <AdminNumericInput
                    id="crud-grant"
                    value={mGrant}
                    onChange={setMGrant}
                    className="w-full bg-transparent text-[15px] font-semibold tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7] space-y-3">
                <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
                  Nilai Survei Kriteria SPK SAW (C1–C5)
                </div>

                <div>
                  <label htmlFor="crud-c1" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                    C1 Penghasilan per Bulan (Rp · Cost)
                  </label>
                  <div className="h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] flex items-center bg-white">
                    <span className="text-[12px] font-semibold text-[#71717A] mr-2">Rp</span>
                    <AdminNumericInput
                      id="crud-c1"
                      value={mC1}
                      onChange={setMC1}
                      className="w-full bg-transparent text-[14px] font-semibold tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="crud-c2" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                      C2 Tanggungan (Jiwa)
                    </label>
                    <AdminNumericInput
                      id="crud-c2"
                      value={mC2}
                      onChange={setMC2}
                      className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
                    />
                  </div>

                  <div>
                    <label htmlFor="crud-c3" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                      C3 Kondisi Rumah (1–5)
                    </label>
                    <input
                      id="crud-c3"
                      type="number"
                      min={1}
                      max={5}
                      value={mC3}
                      onChange={(e) => setMC3(Math.min(5, Math.max(1, Number(e.target.value))))}
                      className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
                    />
                  </div>

                  <div>
                    <label htmlFor="crud-c4" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                      C4 Kelompok Rentan (1–5)
                    </label>
                    <input
                      id="crud-c4"
                      type="number"
                      min={1}
                      max={5}
                      value={mC4}
                      onChange={(e) => setMC4(Math.min(5, Math.max(1, Number(e.target.value))))}
                      className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
                    />
                  </div>

                  <div>
                    <label htmlFor="crud-c5" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                      C5 Urgensi Bantuan (1–5)
                    </label>
                    <input
                      id="crud-c5"
                      type="number"
                      min={1}
                      max={5}
                      value={mC5}
                      onChange={(e) => setMC5(Math.min(5, Math.max(1, Number(e.target.value))))}
                      className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingMustahik}
                className="w-full h-[46px] rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 transition-colors focus-ring"
              >
                {isSavingMustahik
                  ? 'Menyimpan...'
                  : editingCode
                  ? 'Simpan Perubahan Mustahik'
                  : 'Tambah Mustahik & Hitung SAW'}
              </button>
            </form>

            {/* Daftar Mustahik dengan Edit & Hapus */}
            <div className="lg:col-span-7 rounded-[14px] bg-white border border-[#E4E4E7] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
                <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
                  Daftar Mustahik Terdaftar ({filteredMustahik.length})
                </h2>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, kecamatan, ashnaf..."
                  className="h-[38px] px-3.5 rounded-full border border-[#D4D4D8] text-[13px] w-full sm:w-[240px] focus-ring"
                />
              </div>

              <div className="mt-4 divide-y divide-[#E4E4E7]">
                {filteredMustahik.map((row) => (
                  <div
                    key={row.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#18181B]">{row.name}</span>
                        <span className="px-2 py-0.5 rounded-[6px] bg-[#F4F4F5] text-[11px] font-bold text-[#52525B]">
                          {row.ashnaf}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-[6px] text-[11px] font-bold ${
                            row.status === 'Tersalurkan'
                              ? 'bg-[#FFEDD5] text-[#C2410C]'
                              : 'bg-[#F4F4F5] text-[#3F3F46]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>
                      <div className="text-[13px] text-[#52525B] mt-0.5 tabular-nums">
                        {row.id} · Kec. {row.districtName} · Bantuan {formatRupiah(row.recommendedGrant)} · Skor V:{' '}
                        <strong className="text-[#EA580C]">{row.preferenceV.toFixed(4)}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditMustahik(row)}
                        className="h-[32px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMustahik(row)}
                        className="h-[32px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 03: PENYALURAN AMIL LAPANGAN (KONFIRMASI + KOREKSI/HAPUS)
        ================================================================ */}
        {activeTab === 'penyaluran' && (
          <div className="space-y-6">
            <form
              onSubmit={handleConfirmDistribution}
              className="rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-4"
            >
              <div>
                <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                  Eksekusi Amil Lapangan · Kepatuhan 8 Ashnaf
                </div>
                <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
                  Konfirmasi Serah Terima Mustahik Prioritas
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dist-select" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                    Pilih Mustahik Siap Salur (Terurut Skor SAW)
                  </label>
                  <select
                    id="dist-select"
                    value={selectedMustahikCode}
                    onChange={(e) => setSelectedMustahikCode(e.target.value)}
                    disabled={pendingMustahik.length === 0}
                    className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] font-semibold focus-ring"
                  >
                    {pendingMustahik.length > 0 ? (
                      pendingMustahik.map((m, idx) => (
                        <option key={m.id} value={m.id}>
                          #{idx + 1} · {m.name} (Kec. {m.districtName}, {m.ashnaf}, {formatRupiah(m.recommendedGrant)})
                        </option>
                      ))
                    ) : (
                      <option value="">Seluruh mustahik sudah tersalurkan</option>
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="dist-note" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                    Berita Acara & Catatan Amil
                  </label>
                  <input
                    id="dist-note"
                    type="text"
                    required
                    value={amilNote}
                    onChange={(e) => setAmilNote(e.target.value)}
                    className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={pendingMustahik.length === 0 || isConfirmingDist}
                className="h-[46px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-50 focus-ring"
              >
                {isConfirmingDist ? 'Memproses Penyaluran...' : 'Konfirmasi Tersalurkan & Perbarui 14 Kecamatan'}
              </button>
            </form>

            {/* Riwayat Penyaluran dengan Tombol Batalkan/Koreksi */}
            <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
              <div className="pb-4 border-b border-[#E4E4E7]">
                <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
                  Riwayat Penyaluran Terverifikasi ({formatNumber(distributions.length)})
                </h2>
                <p className="text-[13px] text-[#52525B] mt-1">
                  Jika terjadi kesalahan pencatatan, klik <strong>Batalkan / Koreksi</strong> untuk mengurangi angka penyaluran kecamatan & ACR secara otomatis.
                </p>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[12px] font-bold uppercase text-[#52525B]">
                      <th className="py-3 px-4">Mustahik & Kecamatan</th>
                      <th className="py-3 px-4">Ashnaf</th>
                      <th className="py-3 px-4 text-right">Nominal</th>
                      <th className="py-3 px-4">Catatan & Waktu</th>
                      <th className="py-3 px-4 text-right">Koreksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                    {distributions.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#18181B]">{d.mustahikName}</div>
                          <div className="text-[12px] text-[#52525B]">
                            {d.mustahikCode} · Kec. {d.districtName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-[6px] bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold">
                            {d.ashnaf}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#EA580C]">
                          {formatRupiah(d.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-[13px] text-[#52525B]">
                          <div>{d.fieldNote}</div>
                          <div className="text-[12px] text-[#71717A]">{d.distributedAt}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleRevertDistribution(d)}
                            className="h-[32px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                          >
                            Batalkan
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

        {/* ================================================================
            TAB 04: DOKUMENTASI PENYALURAN (CRUD + UPLOAD FOTO)
        ================================================================ */}
        {activeTab === 'dokumentasi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveStory}
              className="lg:col-span-5 rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    {editingStoryId ? 'Edit Dokumentasi Publik' : 'Tambah Dokumentasi Baru'}
                  </div>
                  <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
                    Berita & Foto Penyaluran Zakat
                  </h2>
                </div>
                {editingStoryId && (
                  <button
                    type="button"
                    onClick={resetStoryForm}
                    className="text-[13px] font-semibold text-[#52525B] hover:text-[#18181B]"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="story-title" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Judul Dokumentasi / Program
                </label>
                <input
                  id="story-title"
                  type="text"
                  required
                  value={sTitle}
                  onChange={(e) => setSTitle(e.target.value)}
                  placeholder="Contoh: Penyaluran Sembako Lansia Kec. Belik."
                  className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="story-ashnaf" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Kategori Ashnaf
                  </label>
                  <input
                    id="story-ashnaf"
                    type="text"
                    required
                    value={sAshnaf}
                    onChange={(e) => setSAshnaf(e.target.value)}
                    placeholder="Fakir & Miskin"
                    className="w-full h-[42px] px-3 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                  />
                </div>

                <div>
                  <label htmlFor="story-region" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Kecamatan / Wilayah
                  </label>
                  <input
                    id="story-region"
                    type="text"
                    required
                    value={sRegion}
                    onChange={(e) => setSRegion(e.target.value)}
                    placeholder="Belik · Watukumpul"
                    className="w-full h-[42px] px-3 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                  />
                </div>

                <div>
                  <label htmlFor="story-sub" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Sub-Wilayah Pemalang
                  </label>
                  <select
                    id="story-sub"
                    value={sSubRegion}
                    onChange={(e) => setSSubRegion(e.target.value as 'Timur' | 'Tengah' | 'Selatan')}
                    className="w-full h-[42px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
                  >
                    <option value="Timur">Sub Timur</option>
                    <option value="Tengah">Sub Tengah</option>
                    <option value="Selatan">Sub Selatan</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="story-amount" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                    Label Realisasi Dana
                  </label>
                  <input
                    id="story-amount"
                    type="text"
                    required
                    value={sAmount}
                    onChange={(e) => setSAmount(e.target.value)}
                    placeholder="Rp 15,0 Jt"
                    className="w-full h-[42px] px-3 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="story-ben" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Cakupan Penerima Manfaat
                </label>
                <input
                  id="story-ben"
                  type="text"
                  required
                  value={sBeneficiaries}
                  onChange={(e) => setSBeneficiaries(e.target.value)}
                  placeholder="Contoh: 45 Keluarga Penerima"
                  className="w-full h-[42px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                />
              </div>

              <div>
                <label htmlFor="story-desc" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Ringkasan Berita Penyaluran
                </label>
                <textarea
                  id="story-desc"
                  required
                  rows={3}
                  value={sDescription}
                  onChange={(e) => setSDescription(e.target.value)}
                  placeholder="Ceritakan singkat kegiatan penyaluran zakat di lapangan..."
                  className="w-full p-3 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                />
              </div>

              <div>
                <label htmlFor="story-note" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                  Catatan Audit / Pelaksanaan Lapangan
                </label>
                <textarea
                  id="story-note"
                  rows={2}
                  value={sFieldNote}
                  onChange={(e) => setSFieldNote(e.target.value)}
                  placeholder="Catatan tambahan amil lapangan..."
                  className="w-full p-3 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                />
              </div>

              {/* Photo Upload or Preset */}
              <div className="p-4 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7] space-y-3">
                <label htmlFor="story-photo" className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
                  Upload Foto Dokumentasi (JPG/PNG, maks 5 MB)
                </label>
                <input
                  id="story-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleStoryFileChange}
                  className="block w-full text-[13px] text-[#52525B] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[12px] file:font-semibold file:bg-[#EA580C] file:text-white hover:file:bg-[#C2410C]"
                />

                <div>
                  <label htmlFor="story-preset-img" className="block text-[12px] font-semibold text-[#52525B] mb-1">
                    Atau pilih foto galeri Lazismu bawaan:
                  </label>
                  <select
                    id="story-preset-img"
                    value={sImageUrl}
                    onChange={(e) => {
                      setSImageFile(null);
                      setSImageUrl(e.target.value);
                      setSImagePreview(e.target.value);
                    }}
                    className="w-full h-[38px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[13px]"
                  >
                    {PRESET_STORY_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                {(sImagePreview || sImageUrl) && (
                  <img
                    src={sImagePreview || sImageUrl}
                    alt="Pratinjau dokumentasi"
                    className="w-full h-36 object-cover rounded-[8px] border border-[#E4E4E7]"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isSavingStory}
                className="w-full h-[46px] rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 focus-ring"
              >
                {isSavingStory
                  ? 'Mengunggah & Menyimpan...'
                  : editingStoryId
                  ? 'Simpan Perubahan Dokumentasi'
                  : 'Terbitkan Dokumentasi ke Beranda'}
              </button>
            </form>

            {/* Daftar Dokumentasi Live */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-5">
                <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
                  Dokumentasi Penyaluran Aktif di Beranda ({stories.length})
                </h2>
                <p className="text-[13px] text-[#52525B] mt-1">
                  Setiap penambahan, pengeditan, atau penghapusan langsung tampil di Bagian 03 laman publik.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {stories.map((story) => (
                  <article
                    key={story.id ?? story.code}
                    className="rounded-[14px] bg-white border border-[#E4E4E7] overflow-hidden flex flex-col"
                  >
                    <div className="relative h-40 bg-[#18120E]">
                      <img
                        src={story.image}
                        alt={story.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#18120E]/85 text-[#FDBA74] text-[11px] font-bold uppercase">
                        {story.code} · {story.ashnaf}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white text-[11px] font-bold">
                        {story.amount}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[16px] text-[#18181B] leading-snug">
                          {story.title}
                        </h3>
                        <p className="text-[12px] font-semibold text-[#EA580C] mt-1">
                          {story.region} · {story.beneficiariesCount}
                        </p>
                        <p className="text-[13px] text-[#52525B] mt-1.5 line-clamp-2">
                          {story.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-[#E4E4E7]">
                        <button
                          type="button"
                          onClick={() => handleStartEditStory(story)}
                          className="flex-1 h-[34px] rounded-[8px] border border-[#D4D4D8] bg-white text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStory(story)}
                          className="flex-1 h-[34px] rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
