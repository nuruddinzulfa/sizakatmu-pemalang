import { useId, useMemo, useRef, useState } from "react";
import type { ApiDistrictItem } from "../../lib/api";
import { formatRupiah } from "../../lib/formatters";

interface PemalangDistrictTableProps {
  districts: ApiDistrictItem[];
  onSelectDistrict: (district: ApiDistrictItem) => void;
}

type RegionFilter = "Semua" | ApiDistrictItem["subRegion"];

const REGIONS: RegionFilter[] = ["Semua", "Timur", "Tengah", "Selatan"];

const buttonClass =
  "focus-ring min-h-11 rounded-xl border border-[#D4D4D8] " +
  "bg-white px-4 py-2 text-sm font-semibold text-[#27272A] " +
  "hover:border-[#C2410C] hover:text-[#C2410C]";

function RecipientStatus({ district }: { district: ApiDistrictItem }) {
  return (
    <div className="mx-auto grid w-full max-w-[190px] grid-cols-2 gap-2 text-center">
      <div className="rounded-lg bg-[#FFF0E3] px-1.5 py-2">
        <span className="block text-base font-bold leading-none tabular-nums text-[#9A3412]">
          {district.distributedCount ?? 0}
        </span>

        <span className="mt-1 block text-xs text-[#9A3412]">Dibantu</span>
      </div>

      <div className="rounded-lg bg-[#F4F4F5] px-1.5 py-2">
        <span className="block text-base font-bold leading-none tabular-nums text-[#52525B]">
          {district.readyCount ?? 0}
        </span>

        <span className="mt-1 block text-xs text-[#52525B]">Menunggu</span>
      </div>
    </div>
  );
}

export function PemalangDistrictTable({
  districts,
  onSelectDistrict,
}: PemalangDistrictTableProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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

  function closeTable() {
    setIsOpen(false);

    triggerRef.current?.focus({ preventScroll: true });

    triggerRef.current?.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
  }

  function selectDistrict(district: ApiDistrictItem) {
    setIsOpen(false);

    // Fokus awal kembali ke pemicu.
    // Halaman Pemalang kemudian mengarahkan fokus ke detail kecamatan.
    triggerRef.current?.focus({ preventScroll: true });

    onSelectDistrict(district);
  }

  function resetFilters() {
    setSearch("");
    setRegion("Semua");
    searchRef.current?.focus();
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="rounded-2xl border border-[#E4E4E7] bg-white"
    >
      <h2 id={`${id}-heading`}>
        <button
          ref={triggerRef}
          id={`${id}-trigger`}
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${id}-content`}
          onClick={() => setIsOpen((previous) => !previous)}
          className={`flex w-full scroll-mt-40 flex-col items-start justify-between gap-5 rounded-t-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C] sm:scroll-mt-28 sm:p-7 lg:flex-row lg:items-center ${
            isOpen
              ? "border-b border-[#F2D7C3] bg-[#FFF8F1]"
              : "rounded-b-2xl hover:bg-[#FFFAF5]"
          }`}
        >
          <span className="block">
            <span className="block text-xs font-bold uppercase tracking-[0.08em] text-[#9A3412]">
              Rincian per kecamatan
            </span>

            <span className="font-bebas mt-2 block text-[28px] font-normal leading-tight text-[#18181B] sm:text-[34px]">
              Tabel rincian {districts.length} kecamatan
            </span>

            <span className="mt-2 block text-base font-normal leading-relaxed text-[#52525B]">
              Bandingkan dana dan jumlah penerima bantuan di setiap kecamatan.
            </span>
          </span>

          <span
            className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full border px-6 py-3 text-sm font-bold lg:w-auto ${
              isOpen
                ? "border-[#DFB392] bg-white text-[#9A3412]"
                : "border-[#EA580C] bg-[#EA580C] text-white"
            }`}
          >
            {isOpen ? "Tutup tabel" : "Buka tabel"}

            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-5 transition-transform motion-reduce:transition-none ${
                isOpen ? "rotate-180" : ""
              }`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
      </h2>

      <div
        id={`${id}-content`}
        role="region"
        aria-labelledby={`${id}-heading`}
        hidden={!isOpen}
      >
        {/* Pencarian dan filter */}
        <div className="border-b border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:px-7 sm:py-5">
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
                className="focus-ring min-h-12 w-full rounded-xl border border-[#D4D4D8] bg-white px-4 text-base"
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
                className="focus-ring min-h-12 w-full rounded-xl border border-[#D4D4D8] bg-white px-3 text-base"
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

        {/* Mengikuti guliran halaman, tanpa scroll internal */}
        <div className="px-4 pb-5 sm:px-7">
          {filteredDistricts.length > 0 ? (
            <>
              {/* Tabel desktop */}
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
                        className="border-b border-[#E4E4E7] px-3 py-4 text-center align-middle text-xs font-bold uppercase tracking-wide text-[#52525B]"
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
                      <td className="border-b border-[#E4E4E7] px-3 py-3 align-middle">
                        <button
                          type="button"
                          onClick={() => selectDistrict(district)}
                          aria-label={`Lihat detail Kecamatan ${district.name}`}
                          className="focus-ring group flex min-h-12 w-full flex-col items-center justify-center rounded-md text-center"
                        >
                          <span className="max-w-full break-words font-bold leading-snug text-[#18181B] underline decoration-[#D4D4D8] underline-offset-4 group-hover:text-[#C2410C]">
                            {district.name}
                          </span>

                          <span className="mt-1 block text-[13px] font-normal text-[#71717A]">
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

                      <td className="border-b border-[#E4E4E7] px-3 py-3 align-middle">
                        <RecipientStatus district={district} />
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

              {/* Kartu HP dan tablet */}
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

                        <dd className="mt-1 break-words text-lg font-bold tabular-nums text-[#24262B]">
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

                    <details className="mt-3">
                      <summary className="focus-ring min-h-11 cursor-pointer rounded-md py-2 text-base font-semibold text-[#9A3412]">
                        Golongan penerima
                      </summary>

                      <p className="pb-3 text-base leading-relaxed text-[#52525B]">
                        {district.ashnafBreakdown || "Belum ada data golongan"}
                      </p>
                    </details>

                    <button
                      type="button"
                      onClick={() => selectDistrict(district)}
                      className={`${buttonClass} mt-2 w-full`}
                    >
                      Lihat detail kecamatan
                    </button>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="px-3 py-12 text-center">
              <h3 className="text-xl font-bold">
                {districts.length === 0
                  ? "Data kecamatan belum tersedia"
                  : "Kecamatan tidak ditemukan"}
              </h3>

              <p className="mt-2 text-base text-[#52525B]">
                {districts.length === 0
                  ? "Silakan coba segarkan data halaman."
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

        <footer className="flex flex-col items-start justify-between gap-3 rounded-b-2xl border-t border-[#E4E4E7] px-4 py-4 sm:flex-row sm:items-center sm:px-7">
          <p className="text-sm leading-relaxed text-[#52525B]">
            Informasi ditampilkan tanpa identitas pribadi penerima.
          </p>

          <button
            type="button"
            onClick={closeTable}
            className={`${buttonClass} w-full shrink-0 sm:w-auto`}
          >
            Tutup tabel <span aria-hidden="true">↑</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
