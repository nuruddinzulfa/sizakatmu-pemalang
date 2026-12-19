import type { ApiSubRegionSummary } from "../../lib/api";

interface Props {
  regions: ApiSubRegionSummary[];
  total: number;
}

const COLORS = {
  Selatan: "#ED5909",
  Tengah: "#24262B",
  Timur: "#FFBD61",
};

const money = (value: number) => "Rp" + value.toLocaleString("id-ID");

const percent = (value: number) => value.toFixed(1).replace(".", ",") + "%";

export function DistributionChart({ regions, total }: Props) {
  const rows = regions.map((region) => ({
    ...region,
    share: total > 0 ? region.disbursedAmount / total : 0,
  }));

  const slices = rows.filter((region) => region.share > 0);
  const amount = money(total);

  return (
    <div className="mt-5 grid items-center gap-6 lg:grid-cols-[32%_1fr] lg:gap-[4%]">
      <svg
        viewBox="0 0 280 280"
        className="mx-auto w-full max-w-[230px] lg:max-w-[280px]"
        role="img"
        aria-label={
          total > 0 ? `Total tersalurkan ${amount}` : "Belum ada penyaluran"
        }
      >
        {total <= 0 && (
          <circle
            cx="140"
            cy="140"
            r="108"
            fill="none"
            stroke="#E4E4E7"
            strokeWidth="56"
          />
        )}

        {slices.map((region, index) => {
          const start = slices
            .slice(0, index)
            .reduce((sum, item) => sum + item.share, 0);

          const angle = (start + region.share / 2) * 2 * Math.PI;

          const size = region.share * 100;

          const gap = slices.length > 1 ? Math.min(0.5, size / 3) : 0;

          return (
            <g key={region.name}>
              <title>
                {region.name} · {money(region.disbursedAmount)} ·{" "}
                {percent(size)}
              </title>

              <circle
                cx="140"
                cy="140"
                r="108"
                fill="none"
                strokeWidth="56"
                stroke={COLORS[region.name]}
                pathLength="100"
                transform="rotate(-90 140 140)"
                strokeDasharray={`${size - gap} ${100 - size + gap}`}
                strokeDashoffset={-start * 100 - gap / 2}
              />

              {size >= 8 && (
                <text
                  x={140 + Math.sin(angle) * 108}
                  y={145 - Math.cos(angle) * 108}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={region.name === "Timur" ? "#382408" : "#FFFFFF"}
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
              <th scope="col" className="pb-3 text-left xl:w-[20%]">
                Wilayah
              </th>

              <th scope="col" className="px-0.5 pb-3 text-center xl:w-[25%]">
                <span className="hidden sm:inline">Mustahik </span>
                terbantu
              </th>

              <th scope="col" className="pb-3 pl-2 xl:w-[33%]">
                Dana tersalurkan
              </th>

              <th scope="col" className="pb-3 pl-2">
                Porsi
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((region) => (
              <tr key={region.name} className="border-t border-[#E4E4E7]">
                <th scope="row" className="py-3 text-left sm:py-4">
                  <div className="flex items-baseline gap-1.5 sm:gap-3">
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-[2px] sm:size-3 sm:rounded"
                      style={{
                        backgroundColor: COLORS[region.name],
                      }}
                    />

                    <div className="sm:text-[17px]">
                      {region.name}

                      <div className="whitespace-nowrap text-[10px] font-normal text-[#52525B] sm:text-[13px]">
                        {region.districtCount} kecamatan
                      </div>
                    </div>
                  </div>
                </th>

                <td className="whitespace-nowrap px-0.5 text-center tabular-nums text-[#52525B] sm:text-[15px]">
                  {region.distributedCount} dari {region.mustahikCount}
                </td>

                <td className="pl-2 font-bold sm:text-[17px]">
                  {money(region.disbursedAmount)}
                </td>

                <td className="pl-2 font-bold">
                  {percent(region.share * 100)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {total <= 0 && (
          <p className="mt-2 text-sm text-[#52525B]">Belum ada penyaluran.</p>
        )}
      </div>
    </div>
  );
}
