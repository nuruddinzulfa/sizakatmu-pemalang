import { useId, useState } from "react";

const QUESTIONS = [
  {
    title: "Apa saja yang dinilai?",
    description: "Lima hal, termasuk penghasilan dan jumlah tanggungan.",
    icon: "criteria",
  },
  {
    title: "Bagaimana prosesnya?",
    description: "Dari kunjungan petugas hingga penentuan penerima.",
    icon: "process",
  },
  {
    title: "Apa dasar penilaiannya?",
    description: "Ketentuan penerima zakat dan kondisi ekonomi di Pemalang.",
    icon: "reference",
  },
] as const;

const CRITERIA = [
  "Penghasilan keluarga setiap bulan",
  "Jumlah orang yang ditanggung",
  "Kondisi rumah dan aset keluarga",
  "Anggota keluarga yang perlu perhatian khusus, seperti lansia atau penyandang disabilitas",
  "Kebutuhan mendesak dan bantuan yang pernah diterima",
];

const STEPS = [
  {
    title: "Kunjungan.",
    description:
      "Petugas menemui keluarga dan memeriksa kelayakannya sebagai penerima zakat.",
  },
  {
    title: "Survei.",
    description:
      "Petugas mencatat penghasilan, tanggungan, kondisi rumah, kerentanan, serta kebutuhan mendesak dan riwayat bantuan.",
  },
  {
    title: "Penilaian SAW.",
    description:
      "Sistem menyetarakan skala penilaian, mengalikan nilai setiap kriteria dengan bobotnya, lalu menjumlahkannya untuk menyusun urutan prioritas.",
  },
  {
    title: "Keputusan.",
    description:
      "Petugas meninjau hasil perhitungan SPK dan kondisi keluarga sebelum menentukan siapa yang dibantu lebih dulu.",
  },
];

function QuestionIcon({ type }: { type: (typeof QUESTIONS)[number]["icon"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {type === "criteria" && (
        <>
          <path d="M9 4H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="m8.5 13 2.5 2.5 4.5-5" />
        </>
      )}

      {type === "process" && (
        <>
          <circle cx="6" cy="6" r="3" />
          <circle cx="18" cy="18" r="3" />
          <path d="M9 6h8a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8" />
        </>
      )}

      {type === "reference" && (
        <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15" />
      )}
    </svg>
  );
}

function Answer({ index }: { index: number }) {
  if (index === 0) {
    return (
      <>
        <ul className="space-y-3">
          {CRITERIA.map((criterion) => (
            <li key={criterion} className="flex items-start gap-3">
              <span
                className="mt-[10px] h-2 w-2 shrink-0 rounded-full bg-[#EA580C]"
                aria-hidden="true"
              />
              <span>{criterion}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 rounded-r-[9px] border-l-[3px] border-[#ED6B1F] bg-[#FFF7F0] px-4 py-3">
          <strong className="text-[#9A3500]">Contoh</strong>
          <br />
          Jika kondisi lain sama, keluarga dengan tanggungan lebih banyak
          mendapat prioritas lebih tinggi.
        </p>
      </>
    );
  }

  if (index === 1) {
    return (
      <ol className="space-y-3">
        {STEPS.map((step, stepIndex) => (
          <li key={step.title} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0E5] text-[17px] font-bold text-[#A33400]"
            >
              {stepIndex + 1}
            </span>

            <p>
              <strong className="font-bold text-[#212123]">{step.title}</strong>{" "}
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        <strong className="font-bold text-[#212123]">Siapa yang berhak?</strong>
        <br />
        Petugas memeriksa apakah calon penerima termasuk salah satu dari delapan
        golongan penerima zakat (asnaf), seperti fakir dan miskin.
      </p>

      <p>
        <strong className="font-bold text-[#212123]">
          Bagaimana penghasilan dinilai?
        </strong>
        <br />
        Petugas membandingkan penghasilan keluarga dengan upah minimum Kabupaten
        Pemalang dan penghasilan per orang dengan garis kemiskinan setempat.
      </p>
    </div>
  );
}

export function SawNarrativeSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const accordionId = useId();

  return (
    <section
      id="prioritas-saw"
      aria-labelledby={`${accordionId}-heading`}
      className="scroll-mt-24 bg-[#F8F9FA] px-[var(--gutter)] py-8 text-[#1B1B1E] sm:py-12 lg:py-[60px]"
    >
      <div className="mx-auto grid max-w-[1376px] items-start gap-6 lg:grid-cols-[0.41fr_0.59fr] lg:gap-[6%]">
        <header className="lg:pt-2">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#B43D05] sm:text-[13px]">
            02 / Prioritas Penerima Zakat
          </p>

          <h2
            id={`${accordionId}-heading`}
            className="font-bebas mt-3 text-[40px] leading-[1.03] sm:text-[48px] lg:mt-4 lg:text-[clamp(48px,4.2vw,62px)]"
            style={{ letterSpacing: "0.005em" }}
          >
            Siapa yang menerima{" "}
            <span className="text-[#CC4507]">zakat lebih dulu?</span>
          </h2>

          <p className="mt-4 max-w-[44ch] text-[18px] leading-[1.5] text-[#45454E]">
            Sistem ini menggunakan Sistem Pendukung Keputusan (SPK) dengan
            metode SAW (Simple Additive Weighting) untuk membantu menentukan
            prioritas penerima zakat.
          </p>

          <p className="mt-3 max-w-[44ch] text-[18px] leading-[1.5] text-[#45454E]">
            Kondisi setiap keluarga dinilai berdasarkan hasil survei. Setiap
            kriteria memiliki bobot sesuai tingkat kepentingannya, lalu hasil
            penilaian dijumlahkan untuk menyusun urutan prioritas. Petugas
            LAZISMU meninjau hasilnya sebelum menentukan penerima bantuan.
          </p>
        </header>

        <div className="min-w-0 space-y-3">
          {QUESTIONS.map((question, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${accordionId}-trigger-${index}`;
            const panelId = `${accordionId}-panel-${index}`;

            return (
              <div
                key={question.title}
                className={`overflow-hidden rounded-[15px] border bg-white shadow-[0_2px_5px_#23211D05] ${
                  isOpen
                    ? "border-[#EB722C]"
                    : "border-[#DCDD E1]".replace(" ", "")
                }`}
              >
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenIndex((current) =>
                        current === index ? null : index,
                      )
                    }
                    className={`flex min-h-[76px] w-full items-center gap-3 px-3 py-4 text-left outline-offset-[-4px] transition-colors focus-visible:outline-2 focus-visible:outline-[#9E3707] motion-reduce:transition-none sm:gap-4 sm:p-[18px] ${
                      isOpen
                        ? "border-b border-[#FFE0CB] bg-[#FFF6EE] text-[#9D3500]"
                        : "text-[#1B1B1E] hover:bg-[#FFFAF6]"
                    }`}
                  >
                    <span
                      className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] sm:h-[42px] sm:w-[42px] ${
                        isOpen
                          ? "bg-[#E95409] text-white"
                          : "bg-[#FFF1E7] text-[#C84503]"
                      }`}
                    >
                      <QuestionIcon type={question.icon} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-[19px] font-bold leading-[1.3] sm:text-[20px]">
                        {question.title}
                      </span>

                      {!isOpen && (
                        <span className="mt-1 block text-[16px] font-normal leading-[1.4] text-[#52525B]">
                          {question.description}
                        </span>
                      )}
                    </span>

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className={`h-6 w-6 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  hidden={!isOpen}
                  className="p-4 text-[18px] leading-[1.45] text-[#353539] sm:px-[22px] sm:pb-5"
                >
                  <Answer index={index} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
