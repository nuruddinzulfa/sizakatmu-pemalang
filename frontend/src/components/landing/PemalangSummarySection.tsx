import { MonthlyZakatChart } from "./MonthlyZakatChart";
import type {
  MonthlyZakat,
  ApiSubRegionSummary,
  ApiTransparencyResponse,
} from "../../lib/api";
import { IconArrowRight } from "../ui/Icons";

interface Props {
  monthly?: MonthlyZakat[];
  acrMetrics: ApiTransparencyResponse["data"]["acr"];
  subRegions: ApiSubRegionSummary[];
  onNavigate: (path: string) => void;
  status: "loading" | "ready" | "error";
}

const colors = { Selatan: "#ED5909", Tengah: "#24262B", Timur: "#FFBD61" };
const money = (n: number) =>
  (n < 0 ? "−Rp" : "Rp") + Math.abs(n).toLocaleString("id-ID");
const percent = (n: number) => n.toFixed(1).replace(".", ",") + "%";

const icons = [
  "M3 6h17v14H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12v3M20 11h-6v4h6",
  "M3 3l18 9-18 9 4-9z M7 12h14",
  "M3 6a9 3 0 1 0 18 0a9 3 0 1 0-18 0 M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0",
  "M10 3a9 9 0 1 0 11 11H10z M14 2v8h8a9 9 0 0 0-8-8z",
];

export function DistributionChart({
  regions,
  total,
}: {
  regions: ApiSubRegionSummary[];
  total: number;
}) {
  const rows = regions.map((r) => ({
    ...r,
    share: total ? r.disbursedAmount / total : 0,
  }));
  const slices = rows.filter((r) => r.share > 0);
  const amount = money(total);

  return (
    <div className="mt-5 grid items-center gap-6 lg:grid-cols-[32%_1fr] lg:gap-[4%]">
      <svg
        viewBox="0 0 280 280"
        className="mx-auto w-full max-w-[230px] lg:max-w-[280px]"
        role="img"
        aria-label={
          total ? "Total tersalurkan " + amount : "Belum ada penyaluran"
        }
      >
        {!total && (
          <circle
            cx="140"
            cy="140"
            r="108"
            fill="none"
            stroke="#E4E4E7"
            strokeWidth="56"
          />
        )}
        {slices.map((row, i) => {
          const start = slices.slice(0, i).reduce((sum, s) => sum + s.share, 0);
          const angle = (start + row.share / 2) * 2 * Math.PI;
          const size = row.share * 100;
          const gap = slices.length > 1 ? Math.min(0.5, size / 3) : 0;
          return (
            <g key={row.name}>
              <title>
                {row.name} · {money(row.disbursedAmount)} · {percent(size)}
              </title>
              <circle
                cx="140"
                cy="140"
                r="108"
                fill="none"
                strokeWidth="56"
                stroke={colors[row.name]}
                pathLength="100"
                transform="rotate(-90 140 140)"
                strokeDasharray={[size - gap, 100 - size + gap].join(" ")}
                strokeDashoffset={-start * 100 - gap / 2}
              />
              {size >= 8 && (
                <text
                  x={140 + Math.sin(angle) * 108}
                  y={145 - Math.cos(angle) * 108}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={row.name === "Timur" ? "#382408" : "#fff"}
                >
                  {percent(size)}
                </text>
              )}
            </g>
          );
        })}
        <text
          x="140"
          y="130"
          textAnchor="middle"
          fill="#52525B"
          fontSize="10.5"
          letterSpacing=".8"
          fontWeight="700"
        >
          TOTAL TERSALURKAN
        </text>
        <text
          x="140"
          y="165"
          textAnchor="middle"
          className="font-bebas"
          fill="#18181B"
          fontSize={Math.min(30, 330 / amount.length)}
        >
          {amount}
        </text>
      </svg>

      <div className="min-w-0 overflow-x-auto">
        <table
          aria-label="Rincian penyaluran zakat per wilayah"
          className="w-full text-right text-xs max-[360px]:text-[11px] sm:text-base"
        >
          <thead className="text-[10px] font-bold uppercase tracking-wide text-[#52525B] sm:text-xs">
            <tr>
              <th className="pb-3 text-left xl:w-[20%]">Wilayah</th>
              <th scope="col" className="px-0.5 pb-3 text-center xl:w-[25%]">
                <span className="hidden sm:inline">Mustahik </span>terbantu
              </th>
              <th className="pb-3 pl-2 xl:w-[33%]">Dana tersalurkan</th>
              <th className="pb-3 pl-2">Porsi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-[#E4E4E7]">
                <th scope="row" className="py-3 text-left sm:py-[14px]">
                  <div className="flex items-baseline gap-1.5 sm:gap-3">
                    <span
                      className="size-2 shrink-0 rounded-[2px] sm:size-[13px] sm:rounded"
                      style={{ background: colors[r.name] }}
                    />
                    <div className="sm:text-[17px]">
                      {r.name}
                      <div className="whitespace-nowrap text-[10px] font-normal text-[#52525B] sm:text-[13px] sm:leading-5">
                        {r.districtCount} kecamatan
                      </div>
                    </div>
                  </div>
                </th>
                <td className="whitespace-nowrap px-0.5 text-center tabular-nums text-[#52525B] sm:text-[15px]">
                  {r.distributedCount} dari {r.mustahikCount}
                </td>
                <td className="pl-2 font-bold sm:text-[17px]">
                  {money(r.disbursedAmount)}
                </td>
                <td className="pl-2 font-bold">{percent(r.share * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!total && (
          <p className="mt-2 text-sm text-zinc-600">Belum ada penyaluran.</p>
        )}
      </div>
    </div>
  );
}

export function PemalangSummarySection({
  monthly,
  acrMetrics,
  subRegions,
  onNavigate,
  status,
}: Props) {
  const { totalCollected, totalDisbursed, ratio } = acrMetrics;
  const regions = [...subRegions].sort(
    (a, b) => b.disbursedAmount - a.disbursedAmount,
  );
  const cards = [
    ["Total penghimpunan", money(totalCollected)],
    ["Total penyaluran", money(totalDisbursed)],
    ["Sisa dana", money(totalCollected - totalDisbursed)],
    ["Rasio penyaluran (ACR)", percent(ratio)],
  ];
  const category =
    ratio >= 85 ? "Sangat efektif" : ratio >= 70 ? "Efektif" : "Belum optimal";

  return (
    <section
      id="pemalang"
      className="bg-[#F8F9FA] px-[var(--gutter)] py-9 text-[#18181B]"
    >
      <div className="mb-[26px] flex flex-col gap-5 border-b border-[#E4E4E7] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-[13px] font-bold tracking-[.08em] text-[#D7510B]">
            04 / PEMALANG
          </div>
          <h2
            className="font-bebas mt-3 text-4xl leading-[1.06] sm:text-[50px]"
            style={{ letterSpacing: "0.004em" }}
          >
            Empat Belas Kecamatan, Satu Gerakan.
          </h2>
          <p className="mt-1 text-sm text-[#52525B] sm:text-[16.5px]">
            Pantau dana zakat yang terkumpul dan penyalurannya di 14 kecamatan
            Kabupaten Pemalang.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("/pemalang")}
          className="focus-ring inline-flex h-12 shrink-0 lg:min-w-[264px] lg:translate-y-2 items-center justify-center gap-4 rounded-full bg-[#EA580C] px-6 text-sm font-bold text-white transition-colors hover:bg-[#C2410C]"
        >
          Lihat penyaluran zakat <IconArrowRight className="size-5" />
        </button>
      </div>

      {status !== "ready" ? (
        <p
          role="status"
          className="rounded-[15px] border border-zinc-200 bg-white p-6 text-zinc-600"
        >
          {status === "loading"
            ? "Memuat data penyaluran…"
            : "Data penyaluran belum tersedia. Silakan coba lagi nanti."}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {cards.map(([label, value], i) => (
              <div
                key={label}
                className="rounded-[15px] border border-[#E4E4E7] bg-white p-3 sm:px-[22px] sm:py-5"
              >
                <div className="flex min-h-5 max-[360px]:min-h-[30px] items-center justify-between text-[10px] font-bold uppercase tracking-[.06em] text-[#52525B] sm:text-xs">
                  {label}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="hidden size-5 shrink-0 sm:block"
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={icons[i]} />
                  </svg>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  <span
                    className={
                      "font-bebas break-all text-[clamp(21px,6.6vw,36px)] leading-none " +
                      (i % 2 ? "text-[#EA580C]" : "")
                    }
                    style={{ letterSpacing: "0.005em" }}
                  >
                    {value}
                  </span>
                  {i === 3 && (
                    <span className="rounded-md bg-[#FFF2E6] px-2 py-1 text-[10px] font-bold text-[#AA440B] sm:px-3 sm:text-xs">
                      {category}
                    </span>
                  )}
                </div>
                {i === 3 && (
                  <div className="mt-2.5 h-[7px] overflow-hidden rounded-full bg-[#E4E4E7]">
                    <div
                      className="h-full rounded-full bg-[#EA580C]"
                      style={{ width: Math.min(100, Math.max(0, ratio)) + "%" }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          <MonthlyZakatChart data={monthly} />
          <div className="mt-5 rounded-[15px] border border-[#E4E4E7] bg-white p-4 max-[360px]:px-2 sm:px-8 sm:py-6">
            <h3
              className="font-bebas text-[26px] leading-none sm:text-[33px]"
              style={{ letterSpacing: "0.005em" }}
            >
              Penyaluran zakat per wilayah
            </h3>
            <DistributionChart regions={regions} total={totalDisbursed} />
          </div>
        </>
      )}
    </section>
  );
}
