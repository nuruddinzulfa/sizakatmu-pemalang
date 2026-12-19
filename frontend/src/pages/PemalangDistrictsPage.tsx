import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";

import type {
  ApiDistrictItem,
  ApiPublicDistribution,
  ApiSubRegionSummary,
  ApiTransparencyResponse,
  MonthlyZakat,
} from "../lib/api";

import { formatRupiah } from "../lib/formatters";
import { MonthlyZakatChart } from "../components/landing/MonthlyZakatChart";
import { DistributionChart } from "../components/landing/PemalangSummarySection";
import { PemalangDistrictDetail } from "../components/pemalang/PemalangDistrictDetail";
import { PemalangDistrictTable } from "../components/pemalang/PemalangDistrictTable";

interface PemalangDistrictsPageProps {
  districts: ApiDistrictItem[];
  subRegions: ApiSubRegionSummary[];
  recentDistributions: ApiPublicDistribution[];
  monthly?: MonthlyZakat[];
  acrMetrics: ApiTransparencyResponse["data"]["acr"];
  status: "loading" | "ready" | "error";
  isRefreshing: boolean;
  onRefresh: () => void;
  onNavigate: (path: string) => void;
}

type RegionFilter = "Semua" | ApiDistrictItem["subRegion"];

const FILTERS: RegionFilter[] = ["Semua", "Timur", "Tengah", "Selatan"];

const COLORS = {
  collected: "#24262B",
  disbursed: "#ED5909",
};

const outlineButton =
  "focus-ring min-h-11 rounded-xl border border-[#D4D4D8] " +
  "bg-white px-4 py-2 text-sm font-semibold text-[#27272A] " +
  "hover:border-[#C2410C] hover:text-[#C2410C]";

function money(value: number) {
  return (value < 0 ? "−Rp" : "Rp") + Math.abs(value).toLocaleString("id-ID");
}

function compactMoney(value: number) {
  const units = [
    { limit: 1e12, suffix: " T" },
    { limit: 1e9, suffix: " M" },
    { limit: 1e6, suffix: " jt" },
    { limit: 1e3, suffix: " rb" },
  ];

  const unit = units.find((item) => value >= item.limit);

  if (!unit) return money(value);

  return (
    "Rp" +
    (value / unit.limit).toLocaleString("id-ID", {
      maximumFractionDigits: 2,
    }) +
    unit.suffix
  );
}

function safeAmount(value: number | undefined) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, value)
    : 0;
}

function getChartMaximum(districts: ApiDistrictItem[]) {
  const peak = districts.reduce(
    (highest, district) =>
      Math.max(
        highest,
        safeAmount(district.collectedAmount),
        safeAmount(district.disbursedAmount),
      ),
    0,
  );

  if (peak === 0) return 1;

  const unit = 10 ** Math.floor(Math.log10(peak));

  return Math.ceil(peak / unit) * unit;
}

function DistrictBarChart({
  district,
  maximum,
}: {
  district: ApiDistrictItem;
  maximum: number;
}) {
  const series = [
    {
      name: "Penghimpunan",
      shortName: "Himpun",
      value: safeAmount(district.collectedAmount),
      color: COLORS.collected,
    },
    {
      name: "Penyaluran",
      shortName: "Salur",
      value: safeAmount(district.disbursedAmount),
      color: COLORS.disbursed,
    },
  ];

  return (
    <div
      role="img"
      aria-label={
        `Kecamatan ${district.name}. ` +
        `Penghimpunan ${formatRupiah(series[0].value)}. ` +
        `Penyaluran ${formatRupiah(series[1].value)}. ` +
        `Skala grafik nol sampai ${formatRupiah(maximum)}.`
      }
    >
      <div aria-hidden="true">
        <p className="mb-2 text-[10px] text-[#71717A]">
          Rp0–{compactMoney(maximum)}
        </p>

        <div className="relative h-[110px]">
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((line) => (
              <div
                key={line}
                className={
                  line === 4
                    ? "border-t border-[#D4D4D8]"
                    : "border-t border-dashed border-[#E4E4E7]"
                }
              />
            ))}
          </div>

          <div className="relative grid h-full grid-cols-2 gap-2 px-2">
            {series.map((item) => (
              <div
                key={item.name}
                className="flex h-full items-end justify-center"
              >
                <span
                  className="block w-[62%] max-w-8 rounded-t-[4px]"
                  style={{
                    height: `${(item.value / maximum) * 100}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-1.5 grid grid-cols-2 gap-2 px-2 text-center text-[11px] text-[#52525B]">
          {series.map((item) => (
            <span key={item.name}>{item.shortName}</span>
          ))}
        </div>

        <div className="mt-3 space-y-2 border-t border-[#E4E4E7] pt-2.5">
          {series.map((item) => (
            <div key={item.name}>
              <div className="flex items-center gap-1.5 text-[11px] text-[#52525B]">
                <span
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </div>

              <div
                className="mt-0.5 break-words text-[13px] font-bold tabular-nums"
                style={{
                  color:
                    item.name === "Penyaluran" ? "#B64105" : COLORS.collected,
                }}
              >
                {money(item.value)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PemalangDistrictsPage({
  districts,
  subRegions,
  recentDistributions,
  monthly,
  acrMetrics,
  status,
  isRefreshing,
  onRefresh,
  onNavigate,
}: PemalangDistrictsPageProps) {
  const id = useId();

  const [region, setRegion] = useState<RegionFilter>("Semua");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [columnCount, setColumnCount] = useState(1);

  const gridRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const cardButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusDetailAfterRender = useRef(false);

  const filteredDistricts = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return districts.filter((district) => {
      const matchesRegion = region === "Semua" || district.subRegion === region;

      const matchesSearch = district.name
        .toLocaleLowerCase("id-ID")
        .includes(keyword);

      return matchesRegion && matchesSearch;
    });
  }, [districts, region, search]);

  const selectedIndex = filteredDistricts.findIndex(
    (district) => district.id === selectedId,
  );

  const selectedDistrict =
    selectedIndex >= 0 ? filteredDistricts[selectedIndex] : undefined;

  const selectedDistributions = useMemo(
    () =>
      selectedDistrict
        ? recentDistributions.filter(
            (item) => item.districtId === selectedDistrict.id,
          )
        : [],
    [recentDistributions, selectedDistrict],
  );

  // Skala dihitung dari semua kecamatan, bukan hasil filter.
  const chartMaximum = useMemo(() => getChartMaximum(districts), [districts]);

  const sortedRegions = useMemo(
    () => [...subRegions].sort((a, b) => b.disbursedAmount - a.disbursedAmount),
    [subRegions],
  );

  // Detail ditempatkan setelah kartu terakhir pada baris terpilih.
  const detailAfterIndex =
    selectedIndex < 0
      ? -1
      : Math.min(
          Math.floor(selectedIndex / columnCount) * columnCount +
            columnCount -
            1,
          filteredDistricts.length - 1,
        );

  // Membaca jumlah kolom CSS agar posisi detail selalu sesuai layout.
  useEffect(() => {
    if (status !== "ready") return;

    const grid = gridRef.current;
    if (!grid) return;

    const updateColumns = () => {
      const template = window.getComputedStyle(grid).gridTemplateColumns.trim();

      const count =
        template && template !== "none" ? template.split(/\s+/).length : 1;

      setColumnCount(Math.max(1, count));
    };

    updateColumns();

    const observer = new ResizeObserver(updateColumns);
    observer.observe(grid);

    return () => observer.disconnect();
  }, [status]);

  // Saat memilih dari pop-up, arahkan fokus ke detail yang dibuka.
  useEffect(() => {
    if (!focusDetailAfterRender.current || !selectedDistrict) return;

    const frame = window.requestAnimationFrame(() => {
      const detail = detailRef.current;
      if (!detail) return;

      focusDetailAfterRender.current = false;
      detail.focus({ preventScroll: true });

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      detail.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedDistrict, columnCount, region, search]);

  function changeRegion(nextRegion: RegionFilter) {
    setRegion(nextRegion);
    setSelectedId(null);
    focusDetailAfterRender.current = false;
  }

  function selectFromTable(district: ApiDistrictItem) {
    focusDetailAfterRender.current = true;
    setRegion("Semua");
    setSearch("");
    setSelectedId(district.id);

    // Menangani kecamatan yang detailnya sudah terbuka.
    window.requestAnimationFrame(() => {
      if (!focusDetailAfterRender.current) return;

      const detail = detailRef.current;
      if (!detail) return;

      focusDetailAfterRender.current = false;
      detail.focus({ preventScroll: true });
      detail.scrollIntoView({ behavior: "auto", block: "start" });
    });
  }

  function closeDetail() {
    const previousId = selectedId;
    setSelectedId(null);
    focusDetailAfterRender.current = false;

    if (previousId) {
      cardButtons.current.get(previousId)?.focus({
        preventScroll: true,
      });
    }
  }

  const ratio = acrMetrics.ratio;

  const summaryCards = [
    {
      label: "Total penghimpunan",
      value: money(acrMetrics.totalCollected),
      orange: false,
    },
    {
      label: "Total penyaluran",
      value: money(acrMetrics.totalDisbursed),
      orange: true,
    },
    {
      label: "Sisa dana",
      value: money(acrMetrics.totalCollected - acrMetrics.totalDisbursed),
      orange: false,
    },
    {
      label: "Rasio penyaluran (ACR)",
      value: ratio.toFixed(1).replace(".", ",") + "%",
      orange: true,
    },
  ];

  const category =
    ratio >= 85 ? "Sangat efektif" : ratio >= 70 ? "Efektif" : "Belum optimal";

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-figtree text-[#18181B]">
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className={outlineButton}
            >
              ← Beranda
            </button>

            <div className="hidden sm:block">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#9A3412]">
                Transparansi publik · Kabupaten Pemalang
              </p>
              <p className="font-bebas text-[22px] leading-tight">
                Rincian penyaluran zakat
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className={`${outlineButton} disabled:cursor-wait disabled:opacity-50`}
            >
              {isRefreshing ? "Memuat…" : "Segarkan data"}
            </button>

            <button
              type="button"
              onClick={() => onNavigate("/admin")}
              className="focus-ring min-h-11 rounded-xl bg-[#24262B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
            >
              Halaman Admin
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-7 sm:py-11">
        <section className="border-b border-[#E4E4E7] pb-7">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#9A3412]">
            14 kecamatan / Satu tujuan
          </p>

          <h1 className="font-bebas mt-3 max-w-4xl text-[38px] leading-[1.06] sm:text-[54px]">
            Penyaluran zakat di Kabupaten Pemalang.
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#52525B]">
            Pantau dana yang terkumpul dan tersalurkan. Pilih kecamatan untuk
            melihat rincian bantuan di wilayahmu.
          </p>
        </section>

        {status !== "ready" ? (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-[#E4E4E7] bg-white p-7 text-center"
          >
            <p className="text-base text-[#52525B]">
              {status === "loading"
                ? "Memuat data penghimpunan dan penyaluran…"
                : "Data belum tersedia. Silakan coba segarkan kembali."}
            </p>

            {status === "error" && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className={`${outlineButton} mt-4 disabled:opacity-50`}
              >
                {isRefreshing ? "Memuat…" : "Coba lagi"}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Empat kartu ringkasan */}
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {summaryCards.map((card, index) => (
                <article
                  key={card.label}
                  className="min-w-0 rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5"
                >
                  <p className="min-h-8 text-[10px] font-bold uppercase tracking-wide text-[#52525B] sm:text-xs">
                    {card.label}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <strong
                      className={`font-bebas break-words text-[27px] font-normal leading-none tabular-nums sm:text-[34px] ${
                        card.orange ? "text-[#C2410C]" : ""
                      }`}
                    >
                      {card.value}
                    </strong>

                    {index === 3 && (
                      <span className="rounded-md bg-[#FFF2E6] px-2 py-1 text-[11px] font-bold text-[#9A3412]">
                        {category}
                      </span>
                    )}
                  </div>

                  {index === 3 && (
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E4E4E7]">
                      <div
                        className="h-full rounded-full bg-[#ED5909]"
                        style={{
                          width: `${Math.max(0, Math.min(100, ratio))}%`,
                        }}
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Menggunakan grafik bulanan yang sama dengan landing */}
            <MonthlyZakatChart data={monthly} />

            <p className="mt-2 text-xs text-[#71717A]">
              Pilihan tahun berlaku untuk grafik bulanan. Ringkasan, diagram
              wilayah, dan kartu kecamatan menampilkan total seluruh periode.
            </p>

            {/* Menggunakan donut yang sama dengan landing */}
            <section className="mt-5 rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:px-8 sm:py-6">
              <h2 className="font-bebas text-[28px] leading-tight sm:text-[33px]">
                Penyaluran zakat per wilayah
              </h2>

              <DistributionChart
                regions={sortedRegions}
                total={acrMetrics.totalDisbursed}
              />
            </section>

            {/* Grid kecamatan */}
            <section className="mt-10" aria-labelledby={`${id}-grid-heading`}>
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A3412]">
                Kenali penyaluran di wilayahmu
              </p>

              <h2
                id={`${id}-grid-heading`}
                className="font-bebas mt-2 text-[32px] leading-tight"
              >
                Jelajahi {districts.length} kecamatan
              </h2>

              <p className="mt-2 text-base text-[#52525B]">
                Bandingkan penghimpunan dan penyaluran. Pilih “Lihat detail”
                untuk membuka rincian kecamatan.
              </p>

              <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <i
                    aria-hidden="true"
                    className="size-3 rounded-[3px] bg-[#24262B]"
                  />
                  Penghimpunan
                </span>

                <span className="flex items-center gap-2">
                  <i
                    aria-hidden="true"
                    className="size-3 rounded-[3px] bg-[#ED5909]"
                  />
                  Penyaluran
                </span>
              </div>

              <p className="mt-2 text-xs text-[#71717A]">
                Semua kartu menggunakan skala yang sama.
              </p>

              <div className="my-5 flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Filter wilayah kecamatan"
                  className="flex flex-wrap gap-2"
                >
                  {FILTERS.map((item) => {
                    const count =
                      item === "Semua"
                        ? districts.length
                        : districts.filter(
                            (district) => district.subRegion === item,
                          ).length;

                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={region === item}
                        onClick={() => changeRegion(item)}
                        className={`focus-ring min-h-11 rounded-full border px-4 py-2 text-sm font-semibold ${
                          region === item
                            ? "border-[#ED5909] bg-[#ED5909] text-white"
                            : "border-[#D4D4D8] bg-white text-[#27272A] hover:border-[#C2410C]"
                        }`}
                      >
                        {item} ({count})
                      </button>
                    );
                  })}
                </div>

                <label className="w-full sm:w-60">
                  <span className="sr-only">Cari kecamatan</span>

                  <input
                    type="search"
                    value={search}
                    autoComplete="off"
                    placeholder="Cari kecamatan…"
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setSelectedId(null);
                      focusDetailAfterRender.current = false;
                    }}
                    className="focus-ring min-h-11 w-full rounded-xl border border-[#D4D4D8] bg-white px-4 py-2 text-base"
                  />
                </label>
              </div>

              <p
                role="status"
                aria-atomic="true"
                className="mb-3 text-sm text-[#71717A]"
              >
                Menampilkan {filteredDistricts.length} kecamatan
              </p>

              <div
                ref={gridRef}
                className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 min-[761px]:grid-cols-3 min-[1051px]:grid-cols-4 min-[1200px]:grid-cols-7"
              >
                {filteredDistricts.map((district, index) => {
                  const isSelected = selectedDistrict?.id === district.id;

                  return (
                    <Fragment key={district.id}>
                      <article
                        className={`flex min-w-0 flex-col rounded-xl border px-3 py-3.5 ${
                          isSelected
                            ? "border-[#ED5909] bg-[#FFFAF5] ring-1 ring-[#ED5909]"
                            : "border-[#E4E4E7] bg-white"
                        }`}
                      >
                        <p className="text-[11px] text-[#71717A]">
                          Sub-wilayah {district.subRegion}
                        </p>

                        <h3 className="mt-1 mb-3 min-h-[42px] break-words text-base font-bold leading-snug">
                          {district.name}
                        </h3>

                        <DistrictBarChart
                          district={district}
                          maximum={chartMaximum}
                        />

                        <p className="mt-3 mb-2 text-[11px] leading-relaxed text-[#52525B]">
                          <b>{district.distributedCount ?? 0}</b> dibantu ·{" "}
                          <b>{district.readyCount ?? 0}</b> menunggu
                        </p>

                        <button
                          ref={(element) => {
                            if (element) {
                              cardButtons.current.set(district.id, element);
                            } else {
                              cardButtons.current.delete(district.id);
                            }
                          }}
                          type="button"
                          aria-expanded={isSelected}
                          aria-controls={
                            isSelected ? `${id}-district-detail` : undefined
                          }
                          onClick={() => {
                            focusDetailAfterRender.current = false;
                            setSelectedId(isSelected ? null : district.id);
                          }}
                          className="focus-ring mt-auto flex min-h-11 items-center justify-between gap-2 border-t border-[#E4E4E7] pt-2 text-left text-[13px] font-bold text-[#9A3412]"
                        >
                          {isSelected ? "Tutup detail" : "Lihat detail"}

                          <span aria-hidden="true">
                            {isSelected ? "−" : "+"}
                          </span>
                        </button>
                      </article>

                      {index === detailAfterIndex && selectedDistrict && (
                        <div
                          ref={detailRef}
                          id={`${id}-district-detail`}
                          role="region"
                          aria-label={`Detail Kecamatan ${selectedDistrict.name}`}
                          tabIndex={-1}
                          className="col-span-full scroll-mt-40 rounded-2xl border border-[#FDBA74] bg-[#FFFAF5] p-3 focus-visible:outline-2 focus-visible:outline-[#C2410C] sm:scroll-mt-28 sm:p-5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-[#9A3412]">
                              Detail Kecamatan {selectedDistrict.name}
                            </p>

                            <button
                              type="button"
                              onClick={closeDetail}
                              className={outlineButton}
                            >
                              Tutup <span aria-hidden="true">×</span>
                            </button>
                          </div>

                          <PemalangDistrictDetail
                            district={selectedDistrict}
                            distributions={selectedDistributions}
                          />
                        </div>
                      )}
                    </Fragment>
                  );
                })}
              </div>

              {filteredDistricts.length === 0 && (
                <div className="rounded-2xl border border-[#E4E4E7] bg-white px-5 py-10 text-center">
                  <p className="font-semibold">
                    {districts.length === 0
                      ? "Data kecamatan belum tersedia."
                      : "Kecamatan tidak ditemukan."}
                  </p>

                  {districts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        changeRegion("Semua");
                        setSearch("");
                      }}
                      className={`${outlineButton} mt-4`}
                    >
                      Hapus pencarian dan filter
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Pop-up tabel yang sudah dirapikan */}
            <div className="mt-7">
              <PemalangDistrictTable
                districts={districts}
                onSelectDistrict={selectFromTable}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
