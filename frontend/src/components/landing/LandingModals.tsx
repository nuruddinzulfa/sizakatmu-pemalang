import React, { useState } from 'react';
import {
  type ApiBszRecord,
  type ApiStoryItem,
  type AuthUser,
  backendApi,
  setMuzakkiToken,
} from '../../lib/api';
import { formatRupiah } from '../../lib/formatters';
import { DeterministicQrSvg } from '../ui/CommonUi';
import { IconCheck, IconClose } from '../ui/Icons';
import { MomentStoryModal } from './MomentStoryModal';

interface LandingModalsProps {
  selectedMomentModal: ApiStoryItem | null;
  onCloseMomentModal: () => void;
  activeOverlayView: 'verify' | 'portal' | null;
  onChangeOverlayView: (view: 'verify' | 'portal' | null) => void;
  verifySerialInput: string;
  onChangeVerifySerial: (val: string) => void;
  isVerifyingBsz: boolean;
  verifiedApiRecord: ApiBszRecord | null;
  muzakkiUser: AuthUser | null;
  onMuzakkiAuthChange: (user: AuthUser | null, records: ApiBszRecord[]) => void;
  personalBszRecords: ApiBszRecord[];
  onNavigate: (path: string) => void;
  onToast: (msg: string) => void;
}

export const LandingModals: React.FC<LandingModalsProps> = ({
  selectedMomentModal,
  onCloseMomentModal,
  activeOverlayView,
  onChangeOverlayView,
  verifySerialInput,
  onChangeVerifySerial,
  isVerifyingBsz,
  verifiedApiRecord,
  muzakkiUser,
  onMuzakkiAuthChange,
  personalBszRecords,
  onNavigate,
  onToast,
}) => {
  const [muzakkiEmail, setMuzakkiEmail] = useState('');
  const [muzakkiPassword, setMuzakkiPassword] = useState('');
  const [muzakkiLoginError, setMuzakkiLoginError] = useState('');
  const [isLoggingInMuzakki, setIsLoggingInMuzakki] = useState(false);

  const handleMuzakkiLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMuzakkiLoginError('');
    setIsLoggingInMuzakki(true);
    const res = await backendApi.loginMuzakki(muzakkiEmail.trim(), muzakkiPassword);
    if (res?.data?.token && res.data.user) {
      setMuzakkiToken(res.data.token);
      const txRes = await backendApi.getMyTransactions();
      onMuzakkiAuthChange(res.data.user, txRes?.data || []);
      setIsLoggingInMuzakki(false);
      onToast(`Selamat datang di Portal Muzakki, ${res.data.user.name}.`);
      return;
    }
    setIsLoggingInMuzakki(false);
    setMuzakkiLoginError('Email atau kata sandi Muzakki tidak cocok.');
  };

  const handleMuzakkiLogout = async () => {
    await backendApi.logoutMuzakki();
    setMuzakkiToken(null);
    onMuzakkiAuthChange(null, []);
    onToast('Berhasil keluar dari akun Muzakki.');
  };

  return (
    <>
      {selectedMomentModal && (
        <MomentStoryModal
          story={selectedMomentModal}
          onClose={onCloseMomentModal}
          onNavigate={onNavigate}
        />
      )}

      {activeOverlayView && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            activeOverlayView === 'verify'
              ? 'Verifikasi Keaslian BSZ'
              : 'Portal Muzakki SiZakatMu'
          }
          onClick={() => onChangeOverlayView(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18120E]/80"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-morph-in w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[14px] bg-white text-[#18181B] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeOverlayView('verify')}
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
                  onClick={() => onChangeOverlayView('portal')}
                  className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors ${
                    activeOverlayView === 'portal'
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#F4F4F5] text-[#18181B]'
                  }`}
                >
                  Portal Muzakki Pribadi ({personalBszRecords.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => onChangeOverlayView(null)}
                aria-label="Tutup jendela"
                className="w-[40px] h-[40px] rounded-[10px] border border-[#E4E4E7] bg-white flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] focus-ring"
              >
                <IconClose />
              </button>
            </div>

            {activeOverlayView === 'verify' && (
              <div className="mt-6">
                <div className="text-[12px] font-bold uppercase text-[#EA580C]">
                  Otentikasi Dokumen Zakat (By Serial Number)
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
                    onChange={(e) => onChangeVerifySerial(e.target.value)}
                    placeholder="Contoh: BSZ-PML-2026-00142"
                    className="flex-1 h-[46px] px-3.5 rounded-[10px] bg-[#F8F9FA] border border-[#D4D4D8] text-[15px] font-semibold text-[#18181B] focus-ring"
                  />
                  <button
                    type="button"
                    onClick={() => onChangeVerifySerial('BSZ-PML-2026-00142')}
                    className="h-[46px] px-3.5 rounded-[10px] bg-[#F4F4F5] border border-[#E4E4E7] text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                  >
                    Contoh Seri
                  </button>
                </div>

                {isVerifyingBsz ? (
                  <div className="mt-6 p-5 rounded-[12px] bg-[#F8F9FA] border border-[#E4E4E7] text-[14px] text-[#52525B]">
                    Memeriksa nomor seri pada register BSZ Lazismu Pemalang...
                  </div>
                ) : verifiedApiRecord ? (
                  <div className="mt-6 p-5 rounded-[12px] bg-[#FFF7ED] border border-[#FDBA74] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#EA580C] text-white text-[12px] font-bold uppercase">
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>Terverifikasi Sah · Lazismu Pemalang</span>
                      </div>
                      <div className="font-bebas text-[24px] text-[#18181B]">
                        {verifiedApiRecord.serial}
                      </div>
                      <div className="text-[14px] text-[#3F3F46] space-y-1">
                        <p>
                          Muzakki: <strong>{verifiedApiRecord.muzakkiName}</strong> (
                          {verifiedApiRecord.district})
                        </p>
                        <p>
                          Nominal:{' '}
                          <strong>
                            {verifiedApiRecord.zakatType} · {formatRupiah(verifiedApiRecord.amount)}
                          </strong>
                        </p>
                        <p>
                          Status: <strong className="text-[#EA580C]">{verifiedApiRecord.status}</strong>,{' '}
                          {verifiedApiRecord.allocatedTo}
                        </p>
                      </div>
                      <div className="pt-2">
                        <a
                          href={backendApi.getBszPdfUrl(verifiedApiRecord.serial)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center h-[36px] px-4 rounded-full bg-[#18120E] text-white text-[12px] font-semibold hover:bg-[#EA580C] transition-colors"
                        >
                          Unduh BSZ PDF Resmi
                        </a>
                      </div>
                    </div>

                    <DeterministicQrSvg serial={verifiedApiRecord.serial} />
                  </div>
                ) : (
                  <div className="mt-6 p-5 rounded-[12px] bg-[#FFF7ED] border border-[#FFEDD5] text-[14px] text-[#C2410C]">
                    Nomor seri <strong>{verifySerialInput || '(kosong)'}</strong> tidak ditemukan
                    dalam register BSZ aktif.
                  </div>
                )}
              </div>
            )}

            {activeOverlayView === 'portal' && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-bold uppercase text-[#EA580C]">
                      Privasi Muzakki Terjaga · Akses Perseorangan
                    </div>
                    <h3 className="font-bebas text-[28px] text-[#18181B] leading-tight mt-1">
                      Riwayat Zakat Pribadi Anda.
                    </h3>
                  </div>
                  {muzakkiUser && (
                    <button
                      type="button"
                      onClick={handleMuzakkiLogout}
                      className="h-[34px] px-3.5 rounded-full border border-[#D4D4D8] text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                    >
                      Keluar ({muzakkiUser.name})
                    </button>
                  )}
                </div>

                {!muzakkiUser && (
                  <div className="p-5 rounded-[12px] bg-[#F8F9FA] border border-[#E4E4E7] space-y-4">
                    <p className="text-[14px] text-[#52525B] leading-[1.6]">
                      Demi privasi finansial, riwayat zakat orang lain{' '}
                      <strong>tidak pernah ditampilkan di laman publik</strong>. Masuk dengan akun
                      Muzakki Anda untuk melihat seluruh riwayat pribadi, atau tunaikan zakat di
                      kalkulator agar resi sesi ini muncul otomatis.
                    </p>
                    <form
                      onSubmit={handleMuzakkiLogin}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                    >
                      <input
                        type="email"
                        required
                        value={muzakkiEmail}
                        onChange={(e) => setMuzakkiEmail(e.target.value)}
                        placeholder="Email Muzakki"
                        className="h-[42px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[13px] focus-ring"
                      />
                      <input
                        type="password"
                        required
                        value={muzakkiPassword}
                        onChange={(e) => setMuzakkiPassword(e.target.value)}
                        placeholder="Kata sandi"
                        className="h-[42px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[13px] focus-ring"
                      />
                      <button
                        type="submit"
                        disabled={isLoggingInMuzakki}
                        className="h-[42px] px-4 rounded-[8px] bg-[#EA580C] text-white text-[13px] font-semibold hover:bg-[#C2410C] disabled:opacity-60"
                      >
                        {isLoggingInMuzakki ? 'Masuk...' : 'Masuk Muzakki'}
                      </button>
                    </form>
                    {muzakkiLoginError && (
                      <p className="text-[13px] font-semibold text-[#C2410C]">{muzakkiLoginError}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMuzakkiEmail('muzakki@lazismupemalang.org');
                        setMuzakkiPassword('lazismu2026');
                      }}
                      className="text-[12px] font-semibold text-[#EA580C] hover:underline"
                    >
                      Isi Akun Demo Muzakki (H. Budi Santoso, S.T.)
                    </button>
                  </div>
                )}

                {personalBszRecords.length > 0 ? (
                  <div className="overflow-hidden rounded-[8px] border border-[#E4E4E7]">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
                        <thead>
                          <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                            <th scope="col" className="py-3 px-4">
                              Nomor Seri BSZ
                            </th>
                            <th scope="col" className="py-3 px-4">
                              Jenis & Nominal
                            </th>
                            <th scope="col" className="py-3 px-4 text-center">
                              Status
                            </th>
                            <th scope="col" className="py-3 px-4 text-right">
                              Dokumen
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                          {personalBszRecords.map((rec) => (
                            <tr key={rec.serial} className="hover:bg-[#F8F9FA]">
                              <td className="py-3.5 px-4">
                                <div className="font-bebas text-[18px] text-[#18181B]">
                                  {rec.serial}
                                </div>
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
                              <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onChangeVerifySerial(rec.serial);
                                    onChangeOverlayView('verify');
                                  }}
                                  className="h-[32px] px-2.5 rounded-[8px] border border-[#D4D4D8] bg-white text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                                >
                                  QR
                                </button>
                                <a
                                  href={backendApi.getBszPdfUrl(rec.serial)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center h-[32px] px-2.5 rounded-[8px] bg-[#18120E] text-white text-[12px] font-semibold hover:bg-[#EA580C]"
                                >
                                  PDF
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-[12px] bg-[#F8F9FA] border border-[#E4E4E7] text-[14px] text-[#52525B]">
                    Belum ada riwayat BSZ pribadi pada sesi ini. Silakan masuk dengan akun Muzakki
                    atau tunaikan zakat melalui kalkulator di halaman utama.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
