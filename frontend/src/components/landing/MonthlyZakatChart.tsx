import { useState } from "react";
import type { MonthlyZakat } from "../../lib/api";
import { formatRupiah } from "../../lib/formatters";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function scaleFor(peak: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(1, peak / 4)));
  const step =
    [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => peak < n * 6) ??
    power * 10;
  const count = Math.floor(peak / step) + 1;
  return {
    max: count * step,
    ticks: Array.from({ length: count + 1 }, (_, i) => i * step),
  };
}

function label(value: number) {
  const [factor, unit] =
    value >= 1e12
      ? [1e12, " T"]
      : value >= 1e9
        ? [1e9, " M"]
        : value >= 1e6
          ? [1e6, " jt"]
          : value >= 1e3
            ? [1e3, " rb"]
            : [1, ""];
  return "Rp" + (value / factor).toLocaleString("id-ID") + unit;
}

export function MonthlyZakatChart({ data }: { data?: MonthlyZakat[] }) {
  const current = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format();
  const [selected, setSelected] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const years = [
    ...new Set([current, ...(data ?? []).map((d) => d.period.slice(0, 4))]),
  ]
    .sort()
    .reverse();
  const year = selected || current;
  if (!years.includes(year)) years.push(year);
  const rows = months.map((month, i) => {
    const row = data?.find(
      (d) => d.period === year + "-" + String(i + 1).padStart(2, "0"),
    );
    return {
      month,
      collected: row?.collected ?? 0,
      disbursed: row?.disbursed ?? 0,
    };
  });
  const peak = Math.max(...rows.flatMap((r) => [r.collected, r.disbursed]));
  const { max, ticks } = scaleFor(peak);
  const tip = active === null ? null : rows[active];

  return (
    <div className="mt-5 rounded-[15px] border border-[#E4E4E7] bg-white px-3 py-4 sm:px-8 sm:pt-6 sm:pb-5">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-4 lg:flex lg:gap-7">
        <h3
          className="font-bebas text-[25px] leading-[1.07] sm:text-[33px] lg:mr-auto"
          style={{ letterSpacing: "0.005em" }}
        >
          Penghimpunan dan penyaluran bulanan
        </h3>
        <div className="col-span-2 row-start-2 flex gap-4 text-xs font-semibold text-zinc-700 sm:gap-6 sm:text-sm">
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
        <label className="relative">
          <svg
            className="pointer-events-none absolute top-3 left-3 hidden size-4 sm:block"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M7 3v4M17 3v4M3 10h18" />
          </svg>
          <select
            aria-label="Tahun grafik bulanan"
            value={year}
            onChange={(e) => {
              setSelected(e.target.value);
              setActive(null);
            }}
            className="focus-ring h-10 cursor-pointer appearance-none rounded-[9px] border border-zinc-300 bg-white pr-8 pl-3 text-sm font-bold sm:pr-10 sm:pl-10"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 size-4"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="m3 6 5 5 5-5" />
          </svg>
        </label>
      </div>
      {!data || !peak ? (
        <p className="py-16 text-center text-sm text-zinc-600" role="status">
          {!data
            ? "Rekap bulanan belum tersedia dari server."
            : "Belum ada transaksi pada tahun " + year + "."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto pt-2 pb-9 sm:mt-[25px]">
          <div className="relative ml-11 max-[375px]:ml-9 h-40 min-w-[206px] text-[10px] max-[375px]:text-[8.5px] text-zinc-600 sm:ml-[68px] sm:h-[201px] sm:text-[13px]">
            {ticks.map((tick) => (
              <div
                key={tick}
                style={{ bottom: (tick / max) * 100 + "%" }}
                className={
                  "absolute inset-x-0 border-t " +
                  (tick ? "border-dashed border-zinc-200" : "border-zinc-300")
                }
              >
                <span className="absolute right-full mr-1 -translate-y-1/2 whitespace-nowrap sm:mr-3">
                  {label(tick)}
                </span>
              </div>
            ))}
            <div className="absolute inset-0 grid grid-cols-12">
              {rows.map((row, i) => (
                <button
                  key={row.month}
                  type="button"
                  aria-label={
                    row.month +
                    " " +
                    year +
                    ", penghimpunan " +
                    formatRupiah(row.collected) +
                    ", penyaluran " +
                    formatRupiah(row.disbursed)
                  }
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setActive(i);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") setActive(null);
                  }}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setActive(null);
                  }}
                  className="relative flex min-w-0 items-end justify-center gap-[2px] hover:bg-orange-50/50 focus-visible:outline-orange-600 sm:gap-[5px]"
                >
                  {/* Penghimpunan — hitam */}
                  <span
                    className="w-[32%] max-w-[25px] rounded-t-[2px] bg-[#24262B] sm:w-[23.5%] sm:rounded-t-[4px]"
                    style={{ height: (row.collected / max) * 100 + "%" }}
                  />

                  {/* Penyaluran — oranye */}
                  <span
                    className="w-[32%] max-w-[25px] rounded-t-[2px] bg-[#ED5909] sm:w-[23.5%] sm:rounded-t-[4px]"
                    style={{ height: (row.disbursed / max) * 100 + "%" }}
                  />
                </button>
              ))}
            </div>
            {tip && active !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1 z-10 w-[218px] max-w-full rounded-xl bg-zinc-900 px-3 py-2 text-xs leading-5 text-white shadow-md"
                style={{
                  left:
                    "clamp(0px, calc(" +
                    ((active + 0.5) / 12) * 100 +
                    "% - 109px), 100% - 218px)",
                }}
              >
                <b>
                  {tip.month} {year}
                </b>
                <div className="flex justify-between">
                  Penghimpunan <b>{formatRupiah(tip.collected)}</b>
                </div>
                <div className="flex justify-between">
                  Penyaluran <b>{formatRupiah(tip.disbursed)}</b>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
