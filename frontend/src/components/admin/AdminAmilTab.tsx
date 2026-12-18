import React, { useState } from 'react';
import { type ApiAmilAccount, backendApi } from '../../lib/api';
import { formatNumber, formatRupiah } from '../../lib/formatters';

interface AdminAmilTabProps {
  accounts: ApiAmilAccount[];
  onRefreshAccounts: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminAmilTab: React.FC<AdminAmilTabProps> = ({
  accounts,
  onRefreshAccounts,
  onToast,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateAmil = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    const res = await backendApi.createAmilAccount({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setIsSubmitting(false);

    if (res.ok && res.body?.status === 'ok') {
      setName('');
      setEmail('');
      setPassword('');
      await onRefreshAccounts();
      onToast(res.body.message || 'Akun Amil baru berhasil dibuat.');
      return;
    }

    setFormError(
      res.body?.message || 'Gagal membuat akun Amil. Pastikan email belum terdaftar dan sandi minimal 6 karakter.'
    );
  };

  const handleDeleteAmil = async (acc: ApiAmilAccount) => {
    const ok = window.confirm(
      `Hapus akun Amil Lapangan "${acc.name}" (${acc.email})? Petugas ini tidak lagi dapat login ke portal Admin & Amil.`
    );
    if (!ok) return;

    const res = await backendApi.deleteAmilAccount(acc.id);
    if (res.ok && res.body?.status === 'ok') {
      await onRefreshAccounts();
      onToast(res.body.message || 'Akun Amil berhasil dihapus.');
    } else {
      onToast(res.body?.message || 'Gagal menghapus akun Amil.');
    }
  };

  const amilOnlyCount = accounts.filter((a) => a.role === 'amil').length;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreateAmil}
        className="rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-5"
      >
        <div className="pb-4 border-b border-[#E4E4E7]">
          <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
            Akuntabilitas Personal · Khusus Admin Utama
          </div>
          <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
            Tambah Akun Amil Lapangan Individual
          </h2>
          <p className="text-[14px] text-[#52525B] mt-1.5 max-w-3xl">
            Setiap Amil Lapangan wajib memiliki akun pribadi masing-masing agar setiap konfirmasi
            serah terima zakat otomatis tercatat atas nama akun yang login dan tidak dapat
            disalahgunakan atas nama petugas lain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="amil-acc-name"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Nama Lengkap & Wilayah Tugas
            </label>
            <input
              id="amil-acc-name"
              type="text"
              required
              minLength={3}
              placeholder="Contoh: Rizki Maulana (Amil Kec. Belik)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
            />
          </div>

          <div>
            <label
              htmlFor="amil-acc-email"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Email Login Amil
            </label>
            <input
              id="amil-acc-email"
              type="email"
              required
              placeholder="rizki.belik@lazismupemalang.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
            />
          </div>

          <div>
            <label
              htmlFor="amil-acc-pass"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Kata Sandi Awal (Min. 6 Karakter)
            </label>
            <input
              id="amil-acc-pass"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
            />
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-[13px] font-semibold text-[#C2410C]">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-[44px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-50 focus-ring"
        >
          {isSubmitting ? 'Membuat Akun...' : 'Buat Akun Amil Baru'}
        </button>
      </form>

      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="pb-4 border-b border-[#E4E4E7]">
          <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
            Daftar Petugas & Audit Rekap Penyaluran ({formatNumber(amilOnlyCount)} Amil Aktif)
          </h2>
          <p className="text-[13px] text-[#52525B] mt-1">
            Akun amil yang sudah memiliki riwayat serah terima dikunci dari penghapusan agar rekam
            jejak audit tetap utuh.
          </p>
        </div>

        <div className="mt-4 overflow-hidden rounded-[10px] border border-[#E4E4E7]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] table-fixed border-collapse text-left text-[14px]">
              <colgroup>
                <col className="w-[28%]" />
                <col className="w-[24%]" />
                <col className="w-[10%]" />
                <col className="w-[12%]" />
                <col className="w-[15%]" />
                <col className="w-[11%]" />
              </colgroup>
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[11px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                  <th className="py-3.5 px-4">Nama Petugas</th>
                  <th className="py-3.5 px-4">Email Login</th>
                  <th className="py-3.5 px-4">Peran</th>
                  <th className="py-3.5 px-4">Penyaluran</th>
                  <th className="py-3.5 px-4">Total Tersalurkan</th>
                  <th className="py-3.5 pr-5 pl-4 text-right">Status Akun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3.5 px-4 font-semibold text-[#18181B] truncate">
                      {acc.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#52525B] truncate">{acc.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-[6px] text-[11px] font-bold uppercase ${
                          acc.role === 'admin'
                            ? 'bg-[#18120E] text-white'
                            : 'bg-[#FFEDD5] text-[#C2410C]'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#18181B]">
                      {acc.distributionsCount} kali
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#EA580C] whitespace-nowrap">
                      {formatRupiah(acc.totalDisbursed)}
                    </td>
                    <td className="py-3.5 pr-5 pl-4 text-right">
                      {acc.role === 'admin' ? (
                        <span className="text-[12px] font-medium text-[#71717A] whitespace-nowrap">
                          Admin Utama
                        </span>
                      ) : acc.distributionsCount > 0 ? (
                        <span
                          title="Memiliki riwayat penyaluran terverifikasi"
                          className="text-[12px] font-medium text-[#A1A1AA] whitespace-nowrap"
                        >
                          Terkunci Audit
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteAmil(acc)}
                          className="h-[30px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] whitespace-nowrap"
                        >
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
