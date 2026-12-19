import type { ApiTransparencyResponse } from "../../lib/api";
import { IconArrowRight } from "../ui/Icons";

interface Props {
  acrMetrics: ApiTransparencyResponse["data"]["acr"];
  onNavigate: (path: string) => void;
  status: "loading" | "ready" | "error";
}

function money(value: number) {
  return (value < 0 ? "−Rp" : "Rp") + Math.abs(value).toLocaleString("id-ID");
}

export function PemalangSummarySection({
  acrMetrics,
  onNavigate,
  status,
}: Props) {
  const cards = [
    {
      title: "Total penghimpunan",
      value: acrMetrics.totalCollected,
      color: "#24262B",
      icon: "M3 6h17v14H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12v3 M20 11h-6v4h6",
    },
    {
      title: "Total penyaluran",
      value: acrMetrics.totalDisbursed,
      color: "#C2410C",
      icon: "M3 3l18 9-18 9 4-9z M7 12h14",
    },
  ];

  return (
    <section
      id="pemalang"
      aria-labelledby="pemalang-summary-title"
      className="scroll-mt-24 bg-[#F8F9FA] px-[var(--gutter)] py-9 text-[#18181B] sm:py-12"
    >
      <div className="border-b border-[#E4E4E7] pb-6">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#C2410C]">
          04 / PEMALANG
        </p>

        <h2
          id="pemalang-summary-title"
          className="font-bebas mt-3 text-4xl leading-[1.06] sm:text-[50px]"
          style={{ letterSpacing: "0.004em" }}
        >
          Empat Belas Kecamatan, Satu Gerakan.
        </h2>

        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#52525B]">
          Pantau dana zakat yang terkumpul dan tersalurkan di 14 kecamatan
          Kabupaten Pemalang.
        </p>
      </div>

      {status === "ready" ? (
        <div className="mt-6 grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
          {cards.map((card) => (
            <article
              key={card.title}
              className="min-w-0 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#52525B] sm:text-sm">
                  {card.title}
                </h3>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5 shrink-0 sm:size-6"
                  fill="none"
                  stroke={card.color}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={card.icon} />
                </svg>
              </div>

              <p
                className="font-bebas mt-4 break-words text-[32px] leading-none tabular-nums sm:text-[46px]"
                style={{ color: card.color }}
              >
                {money(card.value)}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p
          role="status"
          className="mt-6 rounded-2xl border border-[#E4E4E7] bg-white p-6 text-base text-[#52525B]"
        >
          {status === "loading"
            ? "Memuat data penghimpunan dan penyaluran…"
            : "Data belum tersedia. Silakan coba kembali nanti."}
        </p>
      )}

      <div className="mt-5 rounded-2xl bg-[#18120E] p-6 text-white sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] sm:text-xs">
              Laporan zakat Kabupaten Pemalang
            </p>

            <h3 className="font-bebas mt-3 text-[30px] leading-[1.1] sm:text-[38px]">
              Lihat rincian penyaluran zakat
              <br className="hidden sm:block" /> di 14 kecamatan.
            </h3>

            <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[#E4E4E7]">
              Lihat grafik bulanan, pembagian dana per wilayah, serta jumlah
              penerima bantuan di setiap kecamatan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("/pemalang")}
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#EA580C] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FDBA74] lg:w-auto"
          >
            Lihat detail 14 kecamatan
            <IconArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
