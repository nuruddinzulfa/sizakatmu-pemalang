import React, { useEffect, useMemo, useState } from 'react';
import {
  type ApiAdminDistribution,
  type ApiAmilAccount,
  type ApiDistrictItem,
  type ApiMustahikRow,
  type ApiStoryItem,
  type AuthUser,
  backendApi,
  setAdminToken,
} from '../lib/api';
import { AdminAmilTab } from '../components/admin/AdminAmilTab';
import { AdminDistributionTab } from '../components/admin/AdminDistributionTab';
import { AdminMustahikTab } from '../components/admin/AdminMustahikTab';
import {
  AdminSpkSawTab,
  type EvaluatedMustahikRow,
  type SawWeights,
} from '../components/admin/AdminSpkSawTab';
import { AdminStoriesTab } from '../components/admin/AdminStoriesTab';
import { evaluateRegionalBenchmark, resolveC1Tier } from '../lib/spkBenchmark';

interface AdminDashboardPageProps {
  authUser: AuthUser | null;
  onAuthChange: (user: AuthUser | null) => void;
  districts: ApiDistrictItem[];
  stories: ApiStoryItem[];
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (path: string) => void;
  onToast: (msg: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  authUser,
  onAuthChange,
  districts,
  stories,
  onRefreshPublicData,
  onNavigate,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<
    'spk' | 'mustahik' | 'penyaluran' | 'dokumentasi' | 'amil'
  >('spk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [mustahikRows, setMustahikRows] = useState<ApiMustahikRow[]>([]);
  const [distributions, setDistributions] = useState<ApiAdminDistribution[]>([]);
  const [amilAccounts, setAmilAccounts] = useState<ApiAmilAccount[]>([]);
  const [weights, setWeights] = useState<SawWeights>({ c1: 30, c2: 20, c3: 20, c4: 15, c5: 15 });
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);
  const [isSavingWeights, setIsSavingWeights] = useState(false);
  const [selectedMustahikCode, setSelectedMustahikCode] = useState('');

  const loadAdminWorkspace = async () => {
    setIsLoadingAdmin(true);
    const [spkRes, distRes, amilRes] = await Promise.all([
      backendApi.getSpkEvaluate(),
      backendApi.getDistributions(),
      authUser?.role === 'admin' ? backendApi.getAmilAccounts() : Promise.resolve(null),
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
    }
    if (distRes?.data) setDistributions(distRes.data);
    if (amilRes?.data) setAmilAccounts(amilRes.data);
    setIsLoadingAdmin(false);
  };

  useEffect(() => {
    if (authUser && (authUser.role === 'admin' || authUser.role === 'amil')) {
      loadAdminWorkspace();
    }
  }, [authUser]);

  const sawResults = useMemo(() => {
    const totalWeight = weights.c1 + weights.c2 + weights.c3 + weights.c4 + weights.c5 || 1;
    const normW: SawWeights = {
      c1: weights.c1 / totalWeight,
      c2: weights.c2 / totalWeight,
      c3: weights.c3 / totalWeight,
      c4: weights.c4 / totalWeight,
      c5: weights.c5 / totalWeight,
    };

    if (mustahikRows.length === 0) {
      return { normW, ranked: [] as EvaluatedMustahikRow[] };
    }

    const minC1Tier = Math.max(1, Math.min(...mustahikRows.map((m) => resolveC1Tier(m.c1_income))));
    const maxC2 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c2_dependents)));
    const minC3 = Math.max(1, Math.min(...mustahikRows.map((m) => m.c3_house)));
    const maxC4 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c4_vulnerable)));
    const maxC5 = Math.max(1, Math.max(...mustahikRows.map((m) => m.c5_urgency)));

    const ranked: EvaluatedMustahikRow[] = mustahikRows
      .map((m) => {
        const regional = evaluateRegionalBenchmark(m.c1_income, m.c2_dependents, m.ashnaf);
        const r1 = minC1Tier / regional.c1Tier;
        const r2 = m.c2_dependents / maxC2;
        const r3 = minC3 / Math.max(1, m.c3_house);
        const r4 = m.c4_vulnerable / maxC4;
        const r5 = m.c5_urgency / maxC5;
        const preferenceV =
          normW.c1 * r1 + normW.c2 * r2 + normW.c3 * r3 + normW.c4 * r4 + normW.c5 * r5;
        return {
          ...m,
          ...regional,
          r: { r1, r2, r3, r4, r5 },
          preferenceV,
        };
      })
      .sort((a, b) => b.preferenceV - a.preferenceV);

    return { normW, ranked };
  }, [mustahikRows, weights]);

  const pendingMustahik = useMemo(
    () => sawResults.ranked.filter((m) => m.status === 'Siap Salur'),
    [sawResults.ranked]
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    const res = await backendApi.loginAdmin(email.trim(), password);
    if (res?.data?.token && res.data.user) {
      setAdminToken(res.data.token);
      setActiveTab(res.data.user.role === 'admin' ? 'spk' : 'mustahik');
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
    setAmilAccounts([]);
    setActiveTab('spk');
    onToast('Anda telah keluar dari halaman Admin.');
  };

  const applyWeightPreset = (preset: 'standard' | 'vulnerable' | 'economy') => {
    if (preset === 'standard') setWeights({ c1: 30, c2: 20, c3: 20, c4: 15, c5: 15 });
    else if (preset === 'vulnerable') setWeights({ c1: 20, c2: 20, c3: 15, c4: 30, c5: 15 });
    else setWeights({ c1: 40, c2: 25, c3: 15, c4: 10, c5: 10 });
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

  const handleRefreshAll = async () => {
    await loadAdminWorkspace();
    await onRefreshPublicData();
  };

  if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'amil')) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] font-figtree flex flex-col">
        <header className="bg-[#18120E] text-white border-b border-white/15">
          <div className="px-[var(--gutter)] h-[68px] flex items-center justify-between">
            <span className="font-bebas text-[24px] tracking-wide text-[#FDBA74]">
              SiZakatMu · Admin & Amil
            </span>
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
              Data identitas calon mustahik, perhitungan peringkat <strong>SPK SAW (C1–C5)</strong>,
              eksekusi penyaluran, dan manajemen dokumentasi penyaluran hanya dapat diakses oleh
              petugas resmi Lazismu Kabupaten Pemalang agar menjaga martabat serta privasi penerima
              zakat.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="page-admin-email"
                  className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
                >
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
                <label
                  htmlFor="page-admin-pass"
                  className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
                >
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
                Isi Cepat Akun Demo Petugas (1 Admin + 3 Amil Lapangan)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    label: 'Admin Zakat Utama',
                    email: 'admin@lazismupemalang.org',
                    primary: true,
                  },
                  {
                    label: 'Amil Sub Tengah (Ust. Fauzan)',
                    email: 'amil@lazismupemalang.org',
                    primary: false,
                  },
                  {
                    label: 'Amil Sub Timur (Siti Rahmawati)',
                    email: 'amil.timur@lazismupemalang.org',
                    primary: false,
                  },
                  {
                    label: 'Amil Sub Selatan (Ahmad Riyanto)',
                    email: 'amil.selatan@lazismupemalang.org',
                    primary: false,
                  },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('lazismu2026');
                    }}
                    className={`h-[38px] px-3 rounded-[8px] border text-[12px] font-semibold focus-ring ${
                      acc.primary
                        ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2410C] hover:bg-[#FFEDD5]'
                        : 'bg-[#F4F4F5] border-[#D4D4D8] text-[#18181B] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const isAdmin = authUser.role === 'admin';
  const effectiveTab =
    !isAdmin && (activeTab === 'spk' || activeTab === 'amil') ? 'mustahik' : activeTab;

  const visibleTabs = isAdmin
    ? [
        { id: 'spk' as const, label: '01 · Prioritas SPK SAW' },
        { id: 'mustahik' as const, label: `02 · Data Mustahik (${mustahikRows.length})` },
        {
          id: 'penyaluran' as const,
          label: `03 · Penyaluran Amil (${pendingMustahik.length} Antre)`,
        },
        {
          id: 'dokumentasi' as const,
          label: `04 · Dokumentasi Penyaluran (${stories.length})`,
        },
        {
          id: 'amil' as const,
          label: `05 · Akun Amil (${amilAccounts.filter((a) => a.role === 'amil').length})`,
        },
      ]
    : [
        { id: 'mustahik' as const, label: `01 · Data Mustahik (${mustahikRows.length})` },
        {
          id: 'penyaluran' as const,
          label: `02 · Penyaluran Amil (${pendingMustahik.length} Antre)`,
        },
        {
          id: 'dokumentasi' as const,
          label: `03 · Dokumentasi Penyaluran (${stories.length})`,
        },
      ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] font-figtree">
      <header className="sticky top-0 z-30 bg-[#18120E] text-white border-b border-white/15">
        <div className="px-[var(--gutter)] h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-[6px] bg-[#EA580C] text-[11px] font-bold uppercase tracking-wider">
              {authUser.role}
            </span>
            <div>
              <div className="font-bebas text-[22px] leading-none tracking-wide text-white">
                {isAdmin ? 'Ruang Kerja Admin & SPK SAW' : 'Ruang Kerja Amil Lapangan'}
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

        <div className="px-[var(--gutter)] bg-[#241A14] border-t border-white/10 overflow-x-auto">
          <div role="tablist" className="flex items-center gap-2 py-2.5">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={effectiveTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-[36px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors focus-ring-dark ${
                  effectiveTab === tab.id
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
            Memuat data operasional dari server...
          </div>
        )}

        {effectiveTab === 'spk' && isAdmin && (
          <AdminSpkSawTab
            weights={weights}
            normWeights={sawResults.normW}
            ranked={sawResults.ranked}
            isSavingWeights={isSavingWeights}
            onChangeWeights={setWeights}
            onApplyPreset={applyWeightPreset}
            onSaveWeights={handleSaveWeights}
            onJumpToDisburse={(code) => {
              setSelectedMustahikCode(code);
              setActiveTab('penyaluran');
            }}
          />
        )}

        {effectiveTab === 'mustahik' && (
          <AdminMustahikTab
            districts={districts}
            ranked={sawResults.ranked}
            onMustahikUpdated={setMustahikRows}
            onRefreshAll={handleRefreshAll}
            onToast={onToast}
          />
        )}

        {effectiveTab === 'penyaluran' && (
          <AdminDistributionTab
            currentUser={authUser}
            pendingMustahik={pendingMustahik}
            distributions={distributions}
            selectedMustahikCode={selectedMustahikCode}
            onSelectMustahikCode={setSelectedMustahikCode}
            onRefreshAll={handleRefreshAll}
            onToast={onToast}
          />
        )}

        {effectiveTab === 'dokumentasi' && (
          <AdminStoriesTab
            stories={stories}
            onRefreshPublicData={onRefreshPublicData}
            onToast={onToast}
          />
        )}

        {effectiveTab === 'amil' && isAdmin && (
          <AdminAmilTab
            accounts={amilAccounts}
            onRefreshAccounts={loadAdminWorkspace}
            onToast={onToast}
          />
        )}
      </main>
    </div>
  );
};
