import React, { useState } from 'react';
import { type ApiStoryItem, backendApi } from '../../lib/api';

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

interface AdminStoriesTabProps {
  stories: ApiStoryItem[];
  onRefreshPublicData: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminStoriesTab: React.FC<AdminStoriesTabProps> = ({
  stories,
  onRefreshPublicData,
  onToast,
}) => {
  const [editingStoryId, setEditingStoryId] = useState<number | null>(null);
  const [sTitle, setSTitle] = useState('');
  const [sAshnaf, setSAshnaf] = useState('Fakir');
  const [sRegion, setSRegion] = useState('Belik · Watukumpul');
  const [sSubRegion, setSSubRegion] = useState<'Timur' | 'Tengah' | 'Selatan'>('Selatan');
  const [sAmount, setSAmount] = useState('Rp 15,0 Jt');
  const [sBeneficiaries, setSBeneficiaries] = useState('45 Keluarga Penerima');
  const [sDescription, setSDescription] = useState('');
  const [sFieldNote, setSFieldNote] = useState('');
  const [sImageUrl, setSImageUrl] = useState('/assets/images/lazismu-penyerahan-program.jpg');
  const [sImageFile, setSImageFile] = useState<File | null>(null);
  const [sImagePreview, setSImagePreview] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'card' | 'clean'>('card');
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setEditingStoryId(null);
    setSTitle('');
    setSAshnaf('Fakir');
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

  const handleStartEdit = (story: ApiStoryItem) => {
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSImageFile(file);
    if (file) setSImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sTitle.trim() || !sDescription.trim()) {
      onToast('Mohon lengkapi judul dan deskripsi dokumentasi penyaluran.');
      return;
    }

    setIsSaving(true);
    const fd = new FormData();
    fd.append('title', sTitle.trim());
    fd.append('ashnaf', sAshnaf.trim());
    fd.append('region', sRegion.trim());
    fd.append('target_sub_region', sSubRegion);
    fd.append('amount_label', sAmount.trim());
    fd.append('beneficiaries_count', sBeneficiaries.trim());
    fd.append('description', sDescription.trim());
    fd.append('field_note', sFieldNote.trim() || sDescription.trim());
    if (sImageFile) fd.append('image_file', sImageFile);
    else fd.append('image_url', sImageUrl);

    const res = editingStoryId
      ? await backendApi.updateStory(editingStoryId, fd)
      : await backendApi.createStory(fd);

    setIsSaving(false);
    if (res?.status === 'ok') {
      await onRefreshPublicData();
      resetForm();
      onToast(res.message);
    } else {
      onToast('Gagal menyimpan dokumentasi penyaluran. Pastikan server backend aktif.');
    }
  };

  const handleDelete = async (story: ApiStoryItem) => {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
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
              onClick={resetForm}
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
              Kategori 8 Ashnaf
            </label>
            <select
              id="story-ashnaf"
              required
              value={sAshnaf}
              onChange={(e) => setSAshnaf(e.target.value)}
              className="w-full h-[42px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
            >
              {!ASHNAF_OPTIONS.includes(sAshnaf as (typeof ASHNAF_OPTIONS)[number]) && sAshnaf && (
                <option value={sAshnaf}>{sAshnaf}</option>
              )}
              {ASHNAF_OPTIONS.map((ashnaf) => (
                <option key={ashnaf} value={ashnaf}>
                  {ashnaf}
                </option>
              ))}
            </select>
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

        <div className="p-4 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7] space-y-3">
          <label
            htmlFor="story-photo"
            className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]"
          >
            Upload Foto Dokumentasi (JPG/PNG, maks 5 MB)
          </label>
          <input
            id="story-photo"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-[13px] text-[#52525B] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[12px] file:font-semibold file:bg-[#EA580C] file:text-white hover:file:bg-[#C2410C]"
          />

          <div>
            <label
              htmlFor="story-preset-img"
              className="block text-[12px] font-semibold text-[#52525B] mb-1"
            >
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
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                  Pratinjau Presisi Beranda (16:10)
                </span>
                <div className="inline-flex rounded-full bg-white border border-[#E4E4E7] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('card')}
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${
                      previewMode === 'card'
                        ? 'bg-[#18120E] text-white'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    Kartu Publik
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('clean')}
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${
                      previewMode === 'clean'
                        ? 'bg-[#18120E] text-white'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    Foto Polos
                  </button>
                </div>
              </div>

              <div className="relative w-full aspect-[16/10] rounded-[12px] overflow-hidden border border-[#D4D4D8] bg-[#18120E] flex flex-col justify-between text-white">
                <img
                  src={sImagePreview || sImageUrl}
                  alt="Pratinjau dokumentasi"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                {previewMode === 'card' && (
                  <>
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to bottom, rgba(24,18,14,0.65) 0%, rgba(24,18,14,0.18) 45%, rgba(24,18,14,0.88) 100%)',
                      }}
                    />
                    <div className="relative z-10 px-4 py-3 flex items-center justify-between border-b border-white/15 text-[11px]">
                      <span className="font-bold uppercase tracking-[0.08em] text-[#FDBA74] truncate pr-2">
                        Program · {sRegion || 'Wilayah Pemalang'}
                      </span>
                      <span className="font-bebas text-[16px] text-white tabular-nums shrink-0">
                        {sAmount || 'Rp 0'}
                      </span>
                    </div>
                    <div className="relative z-10 px-4 py-3.5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FDBA74]">
                        {sAshnaf || '8 Ashnaf'}
                      </div>
                      <div className="font-bebas text-[22px] leading-tight text-white truncate mt-0.5">
                        {sTitle || 'Judul Dokumentasi Penyaluran'}
                      </div>
                      <p className="text-[12px] leading-[1.45] text-white/90 line-clamp-2 mt-1">
                        {sDescription ||
                          'Ringkasan berita penyaluran akan tampil di bagian bawah foto persis seperti pratinjau ini.'}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <p className="text-[11px] text-[#71717A] leading-relaxed">
                Bingkai ini memakai rasio <strong>16:10</strong> yang sama persis dengan kartu
                Bagian 03 & modal detail di beranda publik agar komposisi foto dan teks akurat.
              </p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full h-[46px] rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 focus-ring"
        >
          {isSaving
            ? 'Mengunggah & Menyimpan...'
            : editingStoryId
            ? 'Simpan Perubahan Dokumentasi'
            : 'Terbitkan Dokumentasi ke Beranda'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-5">
          <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
            Dokumentasi Penyaluran Aktif di Beranda ({stories.length})
          </h2>
          <p className="text-[13px] text-[#52525B] mt-1">
            Setiap penambahan, pengeditan, atau penghapusan langsung tampil di Bagian 03 laman
            publik.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stories.map((story) => (
            <article
              key={story.id ?? story.code}
              className="rounded-[14px] bg-white border border-[#E4E4E7] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#18120E]">
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-full h-full object-cover object-center"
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
                  <h3 className="font-bold text-[16px] text-[#18181B] leading-snug">{story.title}</h3>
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
                    onClick={() => handleStartEdit(story)}
                    className="flex-1 h-[34px] rounded-[8px] border border-[#D4D4D8] bg-white text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(story)}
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
  );
};
