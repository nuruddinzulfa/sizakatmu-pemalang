import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ApiDistrictItem } from "../../lib/api";
import { formatRupiah } from "../../lib/formatters";

interface PemalangDistrictTableProps {
  districts: ApiDistrictItem[];
  onSelectDistrict: (district: ApiDistrictItem) => void;
}

type RegionFilter = "Semua" | ApiDistrictItem["subRegion"];

const REGIONS: RegionFilter[] = ["Semua", "Timur", "Tengah", "Selatan"];

const buttonClass =
  "min-h-11 rounded-xl border border-[#D4D4D8] bg-white px-4 py-2 " +
  "font-semibold text-[#27272A] hover:bg-[#F4F4F5] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#C2410C]";

function RecipientStatus({ district }: { district: ApiDistrictItem }) {
  return (
    <div className="flex flex-wrap gap-2 text-[13px]">
      <span className="rounded-md bg-[#FFF0E3] px-2.5 py-1 font-semibold text-[#9A3412]">
        {district.distributedCount ?? 0} sudah dibantu
      </span>

      <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-semibold text-[#52525B]">
        {district.readyCount ?? 0} menunggu
      </span>
    </div>
  );
}

export function PemalangDistrictTable({
  districts,
  onSelectDistrict,
}: PemalangDistrictTableProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingSelection = useRef<ApiDistrictItem | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<RegionFilter>("Semua");

  const filteredDistricts = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return districts.filter((district) => {
      const matchesName = district.name
        .toLocaleLowerCase("id-ID")
        .includes(keyword);

      const matchesRegion = region === "Semua" || district.subRegion === region;

      return matchesName && matchesRegion;
    });
  }, [districts, search, region]);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [search, region]);

  function openDialog() {
    pendingSelection.current = null;
    setSearch("");
    setRegion("Semua");
    setIsOpen(true);
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleClosed() {
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });

    const selected = pendingSelection.current;
    pendingSelection.current = null;

    if (selected) {
      onSelectDistrict(selected);
    }
  }

  function selectDistrict(district: ApiDistrictItem) {
    pendingSelection.current = district;
    closeDialog();
  }

  function resetFilters() {
    setSearch("");
    setRegion("Semua");
    searchRef.current?.focus();
  }

  return (
    <>
      <section
        aria-labelledby={`${id}-section-title`}
        className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#9A3412]">
              Rincian per kecamatan
            </p>

            <h2
              id={`${id}-section-title`}
              className="font-bebas mt-2 text-[30px] leading-tight text-[#18181B] sm:text-[34px]"
            >
              Bagaimana penyaluran di wilayahmu?
            </h2>

            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#52525B]">
              Temukan jumlah dana dan penerima bantuan di kecamatan yang ingin
              kamu lihat.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {REGIONS.filter((item) => item !== "Semua").map((item) => (
                <span
                  key={item}
                  className="rounded-lg bg-[#F4F4F5] px-3 py-1.5 text-sm text-[#52525B]"
                >
                  {item} ·{" "}
                  {
                    districts.filter((district) => district.subRegion === item)
                      .length
                  }{" "}
                  kecamatan
                </span>
              ))}
            </div>
          </div>

          <button
            ref={triggerRef}
            type="button"
            onClick={openDialog}
            aria-haspopup="dialog"
            aria-controls={`${id}-dialog`}
            className="flex min-h-12 shrink-0 items-center justify-center gap-4 rounded-xl bg-[#EA580C] px-6 py-3 text-base font-bold text-white hover:bg-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
          >
            Buka rincian kecamatan
            <span aria-hidden="true" className="text-xl">
              →
            </span>
          </button>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        id={`${id}-dialog`}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onClose={handleClosed}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;

          const bounds = event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            closeDialog();
          }
        }}
        className="fixed inset-0 m-auto h-dvh max-h-dvh w-full max-w-none overflow-hidden border-0 bg-white p-0 text-[#18181B] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm md:h-[90dvh] md:w-[94vw] md:max-w-[1180px] md:rounded-[22px] md:border md:border-[#E4E4E7]"
      >
        <div className="flex h-full min-h-0 flex-col">
          <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E4E7] px-4 py-5 sm:px-7">
            <div>
              <h2
                id={`${id}-title`}
                className="font-bebas text-[28px] leading-tight sm:text-[34px]"
              >
                Rincian {districts.length} kecamatan
              </h2>

              <p
                id={`${id}-description`}
                className="mt-1 text-sm text-[#52525B] sm:text-base"
              >
                Kabupaten Pemalang · Dana dan penerima bantuan
              </p>
            </div>

            <button
              type="button"
              autoFocus
              onClick={closeDialog}
              className={`${buttonClass} flex shrink-0 items-center gap-2 text-sm`}
            >
              Tutup <span aria-hidden="true">✕</span>
            </button>
          </header>

          <div className="shrink-0 border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-4 sm:px-7">
            <div className="grid gap-3 sm:grid-cols-[1fr_240px]">
              <div>
                <label
                  htmlFor={`${id}-search`}
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Cari kecamatan
                </label>

                <input
                  ref={searchRef}
                  id={`${id}-search`}
                  type="search"
                  autoComplete="off"
                  placeholder="Ketik nama kecamatan…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#D4D4D8] bg-white px-4 text-base focus-visible:outline-2 focus-visible:outline-[#C2410C]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${id}-region`}
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Wilayah
                </label>

                <select
                  id={`${id}-region`}
                  value={region}
                  onChange={(event) =>
                    setRegion(event.target.value as RegionFilter)
                  }
                  className="min-h-12 w-full rounded-xl border border-[#D4D4D8] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-[#C2410C]"
                >
                  {REGIONS.map((item) => (
                    <option key={item} value={item}>
                      {item === "Semua" ? "Semua wilayah" : item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p
              role="status"
              aria-atomic="true"
              className="mt-3 text-sm text-[#52525B]"
            >
              Menampilkan {filteredDistricts.length} dari {districts.length}{" "}
              kecamatan
            </p>
          </div>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 overflow-auto overscroll-contain bg-[#F8F9FA] px-4 pb-5 lg:bg-white lg:px-7"
          >
            {filteredDistricts.length > 0 ? (
              <>
                {/* Tabel untuk desktop */}
                <table className="hidden w-full table-fixed border-separate border-spacing-0 text-center text-[15px] lg:table">
                  <caption className="sr-only">
                    Rincian dana dan penerima zakat per kecamatan
                  </caption>

                  <colgroup>
                    <col style={{ width: "19%" }} />
                    <col style={{ width: "19%" }} />
                    <col style={{ width: "20%" }} />
                    <col style={{ width: "24%" }} />
                    <col style={{ width: "18%" }} />
                  </colgroup>

                  <thead>
                    <tr>
                      {[
                        "Kecamatan / wilayah",
                        "Dana terkumpul",
                        "Dana tersalurkan",
                        "Penerima bantuan",
                        "Golongan penerima",
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-white px-3 py-4 text-center align-middle text-xs font-bold uppercase tracking-wide text-[#52525B]"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDistricts.map((district) => (
                      <tr
                        key={district.id}
                        className="transition-colors hover:bg-[#FFF9F3]"
                      >
                        <td className="border-b border-[#E4E4E7] px-3 py-3 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => selectDistrict(district)}
                            aria-label={`Lihat detail Kecamatan ${district.name}`}
                            className="group flex min-h-12 w-full flex-col items-center justify-center rounded-md text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                          >
                            <span className="max-w-full break-words font-bold leading-snug text-[#18181B] underline decoration-[#D4D4D8] underline-offset-4 group-hover:text-[#C2410C] group-hover:decoration-[#C2410C]">
                              {district.name}
                            </span>

                            <span className="mt-1 block text-[13px] font-normal leading-snug text-[#71717A]">
                              Sub {district.subRegion}
                            </span>
                          </button>
                        </td>

                        <td className="border-b border-[#E4E4E7] px-3 py-3 text-center align-middle font-medium tabular-nums text-[#27272A]">
                          <span className="block break-words">
                            {formatRupiah(district.collectedAmount ?? 0)}
                          </span>
                        </td>

                        <td className="border-b border-[#E4E4E7] px-3 py-3 text-center align-middle font-bold tabular-nums text-[#C2410C]">
                          <span className="block break-words">
                            {formatRupiah(district.disbursedAmount)}
                          </span>
                        </td>

                        <td className="border-b border-[#E4E4E7] px-3 py-3 text-center align-middle">
                          <div className="mx-auto grid w-full max-w-[190px] grid-cols-2 gap-2 text-center">
                            <div className="rounded-lg bg-[#FFF0E3] px-1 py-2">
                              <span className="block text-base font-bold leading-none tabular-nums text-[#9A3412]">
                                {district.distributedCount ?? 0}
                              </span>

                              <span className="mt-1 block text-xs leading-tight text-[#9A3412]">
                                Dibantu
                              </span>
                            </div>

                            <div className="rounded-lg bg-[#F4F4F5] px-1 py-2">
                              <span className="block text-base font-bold leading-none tabular-nums text-[#52525B]">
                                {district.readyCount ?? 0}
                              </span>

                              <span className="mt-1 block text-xs leading-tight text-[#52525B]">
                                Menunggu
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="border-b border-[#E4E4E7] px-3 py-3 text-center align-middle text-sm leading-relaxed text-[#52525B]">
                          <span className="block break-words">
                            {district.ashnafBreakdown ||
                              "Belum ada data golongan"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Kartu untuk HP dan tablet */}
                <div className="space-y-3 pt-4 lg:hidden">
                  {filteredDistricts.map((district) => (
                    <article
                      key={district.id}
                      className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5"
                    >
                      <h3 className="text-xl font-bold">
                        Kecamatan {district.name}
                      </h3>

                      <p className="mt-1 text-sm text-[#52525B]">
                        Sub-wilayah {district.subRegion}
                      </p>

                      <dl className="my-4 grid grid-cols-1 gap-3 border-y border-[#E4E4E7] py-4 min-[380px]:grid-cols-2">
                        <div>
                          <dt className="text-sm text-[#52525B]">
                            Dana terkumpul
                          </dt>
                          <dd className="mt-1 break-words text-lg font-bold tabular-nums">
                            {formatRupiah(district.collectedAmount ?? 0)}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-sm text-[#52525B]">
                            Dana tersalurkan
                          </dt>
                          <dd className="mt-1 break-words text-lg font-bold tabular-nums text-[#C2410C]">
                            {formatRupiah(district.disbursedAmount)}
                          </dd>
                        </div>
                      </dl>

                      <RecipientStatus district={district} />

                      <details className="mt-3 text-base">
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#9A3412] focus-visible:outline-2 focus-visible:outline-[#C2410C]">
                          Golongan penerima
                        </summary>

                        <p className="pb-3 leading-relaxed text-[#52525B]">
                          {district.ashnafBreakdown ||
                            "Belum ada data golongan"}
                        </p>
                      </details>

                      <button
                        type="button"
                        onClick={() => selectDistrict(district)}
                        className={`${buttonClass} mt-2 w-full text-base`}
                      >
                        Lihat detail kecamatan →
                      </button>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="px-3 py-14 text-center">
                <h3 className="text-xl font-bold">
                  {districts.length === 0
                    ? "Data kecamatan belum tersedia"
                    : "Kecamatan tidak ditemukan"}
                </h3>

                <p className="mt-2 text-base text-[#52525B]">
                  {districts.length === 0
                    ? "Tutup rincian lalu coba segarkan data halaman."
                    : "Coba nama lain atau tampilkan semua wilayah."}
                </p>

                {districts.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={`${buttonClass} mt-5`}
                  >
                    Hapus pencarian dan filter
                  </button>
                )}
              </div>
            )}
          </div>

          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E4E4E7] bg-white px-4 py-3 sm:px-7">
            <p className="text-xs text-[#52525B] sm:text-sm">
              Informasi ditampilkan tanpa identitas pribadi penerima.
            </p>

            <button
              type="button"
              onClick={closeDialog}
              className={`${buttonClass} shrink-0 text-sm`}
            >
              Tutup rincian
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
