import React, { useState } from 'react';
import { type AuthUser, backendApi, setStoredAuthToken } from '../lib/api';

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

export interface AdminPortalDistrict {
  id: string;
  name: string;
  subRegion: 'Timur' | 'Tengah' | 'Selatan';
}

export interface AdminPortalMustahik {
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

interface AdminAmilPortalProps {
  isOpen: boolean;
  onClose: () => void;
  authUser: AuthUser | null;
  onAuthChange: (user: AuthUser | null) => void;
  districts: AdminPortalDistrict[];
  pendingMustahik: AdminPortalMustahik[];
  selectedMustahikId: string;
  onSelectMustahikId: (id: string) => void;
  amilNoteInput: string;
  onChangeAmilNote: (val: string) => void;
  disburseFeedback: string;
  onConfirmDisbursement: (e: React.FormEvent) => Promise<void> | void;
  onAddMustahik: (item: AdminPortalMustahik) => void;
  weights: { c1: number; c2: number; c3: number; c4: number; c5: number };
  onChangeWeights: React.Dispatch<
    React.SetStateAction<{ c1: number; c2: number; c3: number; c4: number; c5: number }>
  >;
  onToast: (msg: string) => void;
  formatRupiah: (v: number) => string;
}

export const AdminAmilPortal: React.FC<AdminAmilPortalProps> = ({
  isOpen,
  onClose,
  authUser,
  onAuthChange,
  districts,
  pendingMustahik,
  selectedMustahikId,
  onSelectMustahikId,
  amilNoteInput,
  onChangeAmilNote,
  disburseFeedback,
  onConfirmDisbursement,
  onAddMustahik,
  weights,
  onChangeWeights,
  onToast,
  formatRupiah,
}) => {
  const [activeTab, setActiveTab] = useState<'mustahik' | 'amil' | 'bobot'>('mustahik');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Add Mustahik form state
  const [fullName, setFullName] = useState('');
  const [districtSlug, setDistrictSlug] = useState(districts[0]?.id || 'belik');
  const [ashnaf, setAshnaf] = useState<string>('Fakir');
  const [recommendedGrant, setRecommendedGrant] = useState(1250000);
  const [c1Income, setC1Income] = useState(500000);
  const [c2Dependents, setC2Dependents] = useState(4);
  const [c3House, setC3House] = useState(2);
  const [c4Vulnerable, setC4Vulnerable] = useState(4);
  const [c5Urgency, setC5Urgency] = useState(5);
  const [isSavingMustahik, setIsSavingMustahik] = useState(false);
  const [isSavingWeights, setIsSavingWeights] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const res = await backendApi.login(email.trim(), password);
    if (res?.data?.token && res.data.user) {
      setStoredAuthToken(res.data.token);
      onAuthChange(res.data.user);
      setIsLoggingIn(false);
      onToast(`Masuk sebagai ${res.data.user.name} (${res.data.user.role.toUpperCase()}).`);
      return;
    }

    // Offline demo fallback when php artisan serve is not running
    const isDemoAdmin =
      email.trim().toLowerCase() === 'admin@lazismupemalang.org' && password === 'lazismu2026';
    const isDemoAmil =
      email.trim().toLowerCase() === 'amil@lazismupemalang.org' && password === 'lazismu2026';

    if (isDemoAdmin || isDemoAmil) {
      const offlineUser: AuthUser = isDemoAdmin
        ? { id: 1, name: 'Admin Zakat Lazismu Pemalang', email: email.trim(), role: 'admin' }
        : { id: 2, name: 'Amil Lapangan Pemalang', email: email.trim(), role: 'amil' };
      onAuthChange(offlineUser);
      setIsLoggingIn(false);
      onToast(`Masuk sebagai ${offlineUser.name} (mode demo lokal).`);
      return;
    }

    setIsLoggingIn(false);
    setLoginError('Email atau kata sandi salah. Gunakan akun Admin/Amil Lazismu Pemalang.');
  };

  const handleLogout = async () => {
    await backendApi.logout();
    setStoredAuthToken(null);
    onAuthChange(null);
    onToast('Anda telah keluar dari Portal Admin & Amil.');
  };

  const handleCreateMustahik = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      onToast('Mohon isi nama lengkap calon mustahik.');
      return;
    }

    setIsSavingMustahik(true);
    const res = await backendApi.createMustahik({
      full_name: fullName.trim(),
      district_slug: districtSlug,
      ashnaf_category: ashnaf,
      recommended_grant: recommendedGrant,
      c1_income: c1Income,
      c2_dependents: c2Dependents,
      c3_house: c3House,
      c4_vulnerable: c4Vulnerable,
      c5_urgency: c5Urgency,
    });

    const selectedDist = districts.find((d) => d.id === districtSlug);
    const createdRecord: AdminPortalMustahik = {
      id: `MST-${String(Math.floor(100 + Math.random() * 899))}`,
      name: fullName.trim(),
      districtId: districtSlug,
      districtName: selectedDist?.name || 'Pemalang',
      ashnaf,
      c1_income: c1Income,
      c2_dependents: c2Dependents,
      c3_house: c3House,
      c4_vulnerable: c4Vulnerable,
      c5_urgency: c5Urgency,
      recommendedGrant,
      status: 'Siap Salur',
      disbursedNote: '',
    };

    if (res?.data?.spk?.ranked?.length) {
      const serverItem = res.data.spk.ranked.find((r) => r.name === fullName.trim());
      if (serverItem) {
        onAddMustahik(serverItem);
      } else {
        onAddMustahik(createdRecord);
      }
      onToast(`${fullName.trim()} tersimpan di database & langsung masuk peringkat SPK SAW.`);
    } else {
      onAddMustahik(createdRecord);
      onToast(`${fullName.trim()} ditambahkan ke antrean SPK SAW (mode lokal).`);
    }

    setFullName('');
    setIsSavingMustahik(false);
  };

  const handleSavePermanentWeights = async () => {
    setIsSavingWeights(true);
    const res = await backendApi.updateCriteriaWeights(weights);
    setIsSavingWeights(false);
    if (res?.status === 'ok') {
      onToast('Bobot kriteria SPK SAW berhasil disimpan permanen ke database.');
    } else {
      onToast('Bobot kriteria diperbarui untuk sesi ini.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portal Khusus Admin Zakat & Amil Lapangan"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18120E]/80"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-morph-in w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[16px] bg-white text-[#18181B] shadow-2xl border border-[#E4E4E7]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E4E4E7] flex items-center justify-between gap-4 bg-[#F8F9FA]">
          <div>
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Akses Terproteksi · Lazismu Kabupaten Pemalang
            </div>
            <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
              Portal Admin Zakat & Amil Lapangan
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {authUser && (
              <button
                type="button"
                onClick={handleLogout}
                className="h-[36px] px-3.5 rounded-full border border-[#D4D4D8] bg-white text-[13px] font-semibold text-[#18181B] hover:border-[#EA580C] hover:text-[#EA580C] transition-colors focus-ring"
              >
                Keluar ({authUser.role.toUpperCase()})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Portal Admin & Amil"
              className="w-[38px] h-[38px] rounded-[10px] border border-[#D4D4D8] bg-white text-[#18181B] flex items-center justify-center hover:bg-[#F4F4F5] focus-ring"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6">
          {!authUser ? (
            <div className="max-w-md mx-auto py-4">
              <p className="text-[15px] text-[#52525B] leading-[1.6] mb-5">
                Fitur <strong>Tambah Data Mustahik</strong>, <strong>Konfirmasi Serah Terima Amil</strong>, dan{' '}
                <strong>Simpan Bobot SPK SAW</strong> dikunci dari publik agar data zakat tidak dapat diubah sembarangan.
              </p>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                    Email Petugas Lazismu
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@lazismupemalang.org"
                    className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] text-[#18181B] focus-ring"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                    Kata Sandi
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] text-[#18181B] focus-ring"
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
                  {isLoggingIn ? 'Memverifikasi Akses...' : 'Masuk Portal Admin & Amil'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E4E4E7]">
                <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B] mb-2.5">
                  Isi Cepat Akun Demo (Untuk Bimbingan / Expo)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@lazismupemalang.org');
                      setPassword('lazismu2026');
                    }}
                    className="h-[38px] px-3 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[13px] font-semibold text-[#C2410C] hover:bg-[#FFEDD5] transition-colors focus-ring"
                  >
                    Isi Akun Admin Zakat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('amil@lazismupemalang.org');
                      setPassword('lazismu2026');
                    }}
                    className="h-[38px] px-3 rounded-[8px] bg-[#F4F4F5] border border-[#D4D4D8] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] transition-colors focus-ring"
                  >
                    Isi Akun Amil Lapangan
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Authenticated Banner & Tabs */}
              <div className="mb-5 p-3.5 rounded-[10px] bg-[#FFF7ED] border border-[#FDBA74] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span>
                  Login aktif: <strong className="text-[#18181B]">{authUser.name}</strong> ({authUser.email})
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white font-bold uppercase text-[11px]">
                  {authUser.role}
                </span>
              </div>

              <div role="tablist" className="flex flex-wrap gap-2 pb-4 border-b border-[#E4E4E7]">
                {[
                  { id: 'mustahik' as const, label: '01 · Tambah Data Mustahik' },
                  { id: 'amil' as const, label: `02 · Konfirmasi Serah Terima (${pendingMustahik.length})` },
                  { id: 'bobot' as const, label: '03 · Simpan Bobot SAW' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                      activeTab === tab.id
                        ? 'bg-[#18120E] text-white'
                        : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: TAMBAH MUSTAHIK + SURVEI C1-C5 */}
              {activeTab === 'mustahik' && (
                <form onSubmit={handleCreateMustahik} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="mst-name" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                        Nama Lengkap Calon Mustahik
                      </label>
                      <input
                        id="mst-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Contoh: Ibu Wagirah (68 th)"
                        className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
                      />
                    </div>

                    <div>
                      <label htmlFor="mst-district" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                        Kecamatan (14 Kec. Pemalang)
                      </label>
                      <select
                        id="mst-district"
                        value={districtSlug}
                        onChange={(e) => setDistrictSlug(e.target.value)}
                        className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] font-medium focus-ring"
                      >
                        {districts.map((d) => (
                          <option key={d.id} value={d.id}>
                            Kec. {d.name} (Sub {d.subRegion})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="mst-ashnaf" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                        Kategori 8 Ashnaf Syariah
                      </label>
                      <select
                        id="mst-ashnaf"
                        value={ashnaf}
                        onChange={(e) => setAshnaf(e.target.value)}
                        className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] font-medium focus-ring"
                      >
                        {ASHNAF_OPTIONS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="mst-grant" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
                        Rekomendasi Bantuan (Rp)
                      </label>
                      <input
                        id="mst-grant"
                        type="number"
                        min={100000}
                        step={50000}
                        value={recommendedGrant}
                        onChange={(e) => setRecommendedGrant(Math.max(100000, Number(e.target.value)))}
                        className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-[12px] bg-[#F8F9FA] border border-[#E4E4E7]">
                    <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C] mb-3">
                      Hasil Survei Lapangan (5 Kriteria SPK SAW)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label htmlFor="mst-c1" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                          C1 Penghasilan/bln (Rp · Cost)
                        </label>
                        <input
                          id="mst-c1"
                          type="number"
                          min={50000}
                          step={50000}
                          value={c1Income}
                          onChange={(e) => setC1Income(Math.max(50000, Number(e.target.value)))}
                          className="w-full h-[40px] px-3 rounded-[8px] bg-white border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                        />
                      </div>

                      <div>
                        <label htmlFor="mst-c2" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                          C2 Tanggungan (Jiwa · Benefit)
                        </label>
                        <input
                          id="mst-c2"
                          type="number"
                          min={1}
                          max={15}
                          value={c2Dependents}
                          onChange={(e) => setC2Dependents(Math.max(1, Number(e.target.value)))}
                          className="w-full h-[40px] px-3 rounded-[8px] bg-white border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                        />
                      </div>

                      <div>
                        <label htmlFor="mst-c3" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                          C3 Kondisi Rumah (1–5 · Cost)
                        </label>
                        <input
                          id="mst-c3"
                          type="number"
                          min={1}
                          max={5}
                          value={c3House}
                          onChange={(e) => setC3House(Math.min(5, Math.max(1, Number(e.target.value))))}
                          className="w-full h-[40px] px-3 rounded-[8px] bg-white border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                        />
                      </div>

                      <div>
                        <label htmlFor="mst-c4" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                          C4 Kelompok Rentan (1–5 · Benefit)
                        </label>
                        <input
                          id="mst-c4"
                          type="number"
                          min={1}
                          max={5}
                          value={c4Vulnerable}
                          onChange={(e) => setC4Vulnerable(Math.min(5, Math.max(1, Number(e.target.value))))}
                          className="w-full h-[40px] px-3 rounded-[8px] bg-white border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                        />
                      </div>

                      <div>
                        <label htmlFor="mst-c5" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                          C5 Urgensi Bantuan (1–5 · Benefit)
                        </label>
                        <input
                          id="mst-c5"
                          type="number"
                          min={1}
                          max={5}
                          value={c5Urgency}
                          onChange={(e) => setC5Urgency(Math.min(5, Math.max(1, Number(e.target.value))))}
                          className="w-full h-[40px] px-3 rounded-[8px] bg-white border border-[#D4D4D8] text-[14px] tabular-nums focus-ring"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingMustahik}
                    className="h-[46px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 transition-colors focus-ring"
                  >
                    {isSavingMustahik ? 'Menyimpan & Menghitung SAW...' : 'Simpan Mustahik & Hitung Peringkat SAW'}
                  </button>
                </form>
              )}

              {/* TAB 2: KONFIRMASI SERAH TERIMA AMIL */}
              {activeTab === 'amil' && (
                <form onSubmit={onConfirmDisbursement} className="mt-5 space-y-4">
                  <p className="text-[14px] text-[#52525B]">
                    Konfirmasi penyaluran langsung untuk kandidat <strong>Siap Salur</strong> teratas dari peringkat SPK SAW. Status dana muzakki & indeks ACR Pemalang akan langsung diperbarui.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="portal-amil-select" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Kandidat Mustahik (Prioritas SAW)
                      </label>
                      <select
                        id="portal-amil-select"
                        value={selectedMustahikId}
                        onChange={(e) => onSelectMustahikId(e.target.value)}
                        disabled={pendingMustahik.length === 0}
                        className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[14px] font-semibold focus-ring"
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
                    </div>

                    <div>
                      <label htmlFor="portal-amil-note" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
                        Catatan Berita Acara Amil
                      </label>
                      <input
                        id="portal-amil-note"
                        type="text"
                        value={amilNoteInput}
                        onChange={(e) => onChangeAmilNote(e.target.value)}
                        className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[14px] focus-ring"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={pendingMustahik.length === 0}
                      className="h-[44px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-50 transition-colors focus-ring"
                    >
                      Tandai Tersalurkan & Perbarui ACR
                    </button>

                    <span className="text-[14px] font-semibold text-[#52525B] tabular-nums">
                      Antrean Siap Salur: <strong className="text-[#18181B]">{pendingMustahik.length} Mustahik</strong>
                    </span>
                  </div>

                  {disburseFeedback && (
                    <div
                      role="status"
                      className="p-3.5 rounded-[10px] bg-[#FFF7ED] border border-[#FDBA74] text-[14px] font-semibold text-[#C2410C]"
                    >
                      {disburseFeedback}
                    </div>
                  )}
                </form>
              )}

              {/* TAB 3: BOBOT PERMANEN SAW */}
              {activeTab === 'bobot' && (
                <div className="mt-5 space-y-4">
                  <p className="text-[14px] text-[#52525B]">
                    Atur bobot permanen 5 kriteria SPK SAW yang disimpan ke basis data Lazismu Kabupaten Pemalang.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: 'c1' as const, label: 'C1 Penghasilan (Cost)' },
                      { key: 'c2' as const, label: 'C2 Tanggungan (Benefit)' },
                      { key: 'c3' as const, label: 'C3 Kondisi Rumah (Cost)' },
                      { key: 'c4' as const, label: 'C4 Kelompok Rentan (Benefit)' },
                      { key: 'c5' as const, label: 'C5 Urgensi Bantuan (Benefit)' },
                    ].map((c) => (
                      <div key={c.key} className="p-3.5 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7]">
                        <div className="flex items-center justify-between text-[13px] font-semibold mb-2">
                          <span>{c.label}</span>
                          <span className="text-[#EA580C] tabular-nums">{weights[c.key]}</span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={60}
                          step={5}
                          value={weights[c.key]}
                          onChange={(e) =>
                            onChangeWeights((prev) => ({ ...prev, [c.key]: Number(e.target.value) }))
                          }
                          className="w-full lazismu-slider"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={isSavingWeights}
                    onClick={handleSavePermanentWeights}
                    className="h-[44px] px-6 rounded-full bg-[#18120E] text-white text-[14px] font-semibold hover:bg-[#EA580C] disabled:opacity-60 transition-colors focus-ring"
                  >
                    {isSavingWeights ? 'Menyimpan Bobot...' : 'Simpan Bobot Permanen ke Database'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
