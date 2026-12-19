import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  type ApiBszRecord,
  type MonthlyZakat,
  type ApiDistrictItem,
  type ApiPublicDistribution,
  type ApiStoryItem,
  type ApiSubRegionSummary,
  type AuthUser,
  backendApi,
  getAdminToken,
  getMuzakkiToken,
} from "./lib/api";

import {
  DISTRIBUTION_MOMENTS,
  INITIAL_BSZ_RECORDS,
  INITIAL_DISTRICTS,
  INITIAL_SUB_REGIONS,
} from "./data/fallbackData";

import { usePathnameRouter, usePrefersReducedMotion } from "./hooks/useMotion";

import { DynamicIslandNav } from "./components/landing/DynamicIslandNav";
import { FooterSection } from "./components/landing/FooterSection";
import { HeroSection } from "./components/landing/HeroSection";
import { LandingModals } from "./components/landing/LandingModals";
import { PemalangSummarySection } from "./components/landing/PemalangSummarySection";
import { PenghimpunanSection } from "./components/landing/PenghimpunanSection";
import { PenyaluranSection } from "./components/landing/PenyaluranSection";
import { SawNarrativeSection } from "./components/landing/SawNarrativeSection";

import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { PemalangDistrictsPage } from "./pages/PemalangDistrictsPage";

const SECTION_META = [
  {
    id: "penghimpunan",
    num: "01",
    label: "Penghimpunan",
  },
  {
    id: "prioritas-saw",
    num: "02",
    label: "Alur SPK SAW",
  },
  {
    id: "penyaluran",
    num: "03",
    label: "Dokumentasi",
  },
  {
    id: "pemalang",
    num: "04",
    label: "Pemalang",
  },
];

interface AcrMetrics {
  totalCollected: number;
  totalDisbursed: number;
  totalMustahik: number;
  totalDistributedMustahik: number;
  totalMuzakki: number;
  ratio: number;
  category: string;
}

type SummaryStatus = "loading" | "ready" | "error";

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const { pathname, navigate } = usePathnameRouter();

  const [heroRevealed, setHeroRevealed] = useState(false);

  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [showStickyRail, setShowStickyRail] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("penghimpunan");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeOverlayView, setActiveOverlayView] = useState<
    "verify" | "portal" | null
  >(null);

  const [selectedMomentModal, setSelectedMomentModal] =
    useState<ApiStoryItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [muzakkiUser, setMuzakkiUser] = useState<AuthUser | null>(null);

  const [verifySerialInput, setVerifySerialInput] =
    useState("BSZ-PML-2026-00142");

  const [verifiedApiRecord, setVerifiedApiRecord] =
    useState<ApiBszRecord | null>(null);

  const [isVerifyingBsz, setIsVerifyingBsz] = useState(false);

  // Catatan BSZ milik sesi browser atau akun muzakki yang aktif.
  const [sessionBszRecords, setSessionBszRecords] = useState<ApiBszRecord[]>(
    [],
  );

  const [accountBszRecords, setAccountBszRecords] = useState<ApiBszRecord[]>(
    [],
  );

  const [districts, setDistricts] =
    useState<ApiDistrictItem[]>(INITIAL_DISTRICTS);

  const [subRegions, setSubRegions] =
    useState<ApiSubRegionSummary[]>(INITIAL_SUB_REGIONS);

  const [recentDistributions, setRecentDistributions] = useState<
    ApiPublicDistribution[]
  >([]);

  const [serverAcr, setServerAcr] = useState<AcrMetrics | null>(null);

  const [monthly, setMonthly] = useState<MonthlyZakat[]>();

  const [summaryStatus, setSummaryStatus] = useState<SummaryStatus>("loading");

  const [stories, setStories] = useState<ApiStoryItem[]>(DISTRIBUTION_MOMENTS);

  const [featuredStoryIdx, setFeaturedStoryIdx] = useState(0);

  const [isRefreshingPublic, setIsRefreshingPublic] = useState(false);

  const requestId = useRef(0);
  const pendingTransparency = useRef(false);

  const triggerToast = useCallback((text: string) => {
    setToastMessage(text);
  }, []);

  // Animasi awal hero.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setHeroRevealed(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Toast otomatis hilang.
  useEffect(() => {
    if (!toastMessage) return;

    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);

    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Menutup overlay landing melalui Escape.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setActiveOverlayView(null);
      setSelectedMomentModal(null);
      setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Navigasi sticky, progress scroll, dan parallax khusus landing.
  useEffect(() => {
    if (pathname !== "/") return;

    let ticking = false;
    let lastSticky = false;
    let lastSection = "penghimpunan";

    const updateScrollState = () => {
      const y = window.scrollY || 0;

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const progressRatio =
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progressRatio})`;
      }

      if (
        heroImgRef.current &&
        !reducedMotion &&
        y < window.innerHeight * 1.2
      ) {
        const parallaxY = Math.min(88, Math.round(y * 0.14));

        heroImgRef.current.style.transform = `translate3d(0, ${parallaxY}px, 0) scale(1.06)`;
      }

      const nextSticky = y > Math.max(380, window.innerHeight * 0.62);

      if (nextSticky !== lastSticky) {
        lastSticky = nextSticky;
        setShowStickyRail(nextSticky);
      }

      const probeOffset = y + window.innerHeight * 0.34;

      for (let index = SECTION_META.length - 1; index >= 0; index--) {
        const section = SECTION_META[index];
        const element = document.getElementById(section.id);

        if (element && element.offsetTop <= probeOffset) {
          if (section.id !== lastSection) {
            lastSection = section.id;
            setActiveSectionId(section.id);
          }

          break;
        }
      }

      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;

      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    window.addEventListener("resize", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion, pathname]);

  // Mengambil ringkasan, data bulanan, dan data kecamatan.
  const syncTransparency = useCallback(async () => {
    pendingTransparency.current = true;

    const id = ++requestId.current;
    const response = await backendApi.getTransparency();

    // Abaikan respons lama jika sudah ada permintaan yang lebih baru.
    if (id !== requestId.current) return;

    pendingTransparency.current = false;

    const data = response?.data;
    const regions = data?.subRegions;

    if (
      !data?.acr ||
      !Array.isArray(regions) ||
      ![data.acr.totalCollected, data.acr.totalDisbursed, data.acr.ratio].every(
        Number.isFinite,
      ) ||
      regions.some(
        (region) =>
          !Number.isFinite(region.disbursedAmount) ||
          region.disbursedAmount < 0,
      ) ||
      regions.reduce((total, region) => total + region.disbursedAmount, 0) !==
        data.acr.totalDisbursed
    ) {
      setSummaryStatus("error");
      return;
    }

    // Daftar kosong dari server juga harus menggantikan data sebelumnya.
    if (Array.isArray(data.districts)) {
      setDistricts(data.districts);
    }

    setMonthly(data.monthly);
    setSubRegions(regions);
    setRecentDistributions(data.recentDistributions ?? []);

    setServerAcr({
      ...data.acr,
      totalDistributedMustahik:
        data.acr.totalDistributedMustahik ??
        regions.reduce((total, region) => total + region.distributedCount, 0),
    });

    setSummaryStatus("ready");
  }, []);

  // Refresh manual sekaligus mengambil dokumentasi penyaluran.
  const syncPublicData = useCallback(async () => {
    setIsRefreshingPublic(true);

    try {
      const [, storiesResponse] = await Promise.all([
        syncTransparency(),
        backendApi.getStories(),
      ]);

      if (storiesResponse?.data?.length) {
        setStories(storiesResponse.data);
      }
    } finally {
      setIsRefreshingPublic(false);
    }
  }, [syncTransparency]);

  // Pembaruan otomatis untuk landing dan halaman Pemalang.
  useEffect(() => {
    const isPublicPage = pathname === "/" || pathname.startsWith("/pemalang");

    if (!isPublicPage) return;

    const refresh = () => {
      if (!document.hidden && !pendingTransparency.current) {
        void syncTransparency();
      }
    };

    refresh();

    const timer = window.setInterval(refresh, 15000);

    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [pathname, syncTransparency]);

  // Memuat data awal dan memeriksa sesi akun.
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      await syncPublicData();

      if (!active) return;

      if (getAdminToken()) {
        const me = await backendApi.meAdmin();

        if (
          active &&
          me?.data &&
          (me.data.role === "admin" || me.data.role === "amil")
        ) {
          setAdminUser(me.data);
        }
      }

      if (getMuzakkiToken()) {
        const [meMuzakki, myTransactions] = await Promise.all([
          backendApi.meMuzakki(),
          backendApi.getMyTransactions(),
        ]);

        if (active && meMuzakki?.data) {
          setMuzakkiUser(meMuzakki.data);
        }

        if (active && myTransactions?.data) {
          setAccountBszRecords(myTransactions.data);
        }
      }
    };

    void bootstrap();

    return () => {
      active = false;
    };
  }, [syncPublicData]);

  // Verifikasi BSZ dengan debounce.
  useEffect(() => {
    if (activeOverlayView !== "verify") return;

    const clean = verifySerialInput.trim();

    if (!clean) {
      setVerifiedApiRecord(null);
      return;
    }

    let cancelled = false;

    setIsVerifyingBsz(true);

    const timer = window.setTimeout(async () => {
      const response = await backendApi.verifyBsz(clean);

      if (cancelled) return;

      if (response?.valid && response.data) {
        setVerifiedApiRecord(response.data);
      } else {
        const localMatch =
          [
            ...sessionBszRecords,
            ...accountBszRecords,
            ...INITIAL_BSZ_RECORDS,
          ].find(
            (record) => record.serial.toUpperCase() === clean.toUpperCase(),
          ) ?? null;

        setVerifiedApiRecord(localMatch);
      }

      setIsVerifyingBsz(false);
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    activeOverlayView,
    verifySerialInput,
    sessionBszRecords,
    accountBszRecords,
  ]);

  // Menjaga indeks dokumentasi tetap valid setelah refresh.
  useEffect(() => {
    if (featuredStoryIdx >= stories.length && stories.length > 0) {
      setFeaturedStoryIdx(0);
    }
  }, [stories.length, featuredStoryIdx]);

  const personalBszRecords = useMemo(() => {
    const records = new Map<string, ApiBszRecord>();

    [...sessionBszRecords, ...accountBszRecords].forEach((record) => {
      if (!records.has(record.serial)) {
        records.set(record.serial, record);
      }
    });

    return Array.from(records.values());
  }, [sessionBszRecords, accountBszRecords]);

  const acrMetrics = useMemo<AcrMetrics>(() => {
    if (serverAcr) return serverAcr;

    const totalDisbursed = districts.reduce(
      (total, district) => total + district.disbursedAmount,
      0,
    );

    const totalMustahik = districts.reduce(
      (total, district) => total + district.mustahikCount,
      0,
    );

    const totalMuzakki = districts.reduce(
      (total, district) => total + district.muzakkiCount,
      0,
    );

    const fallbackCollected = Math.max(totalDisbursed, 20500000);

    const ratio = Math.min(
      100,
      Math.round((totalDisbursed / fallbackCollected) * 1000) / 10,
    );

    const category =
      ratio < 70
        ? "Below Optimal"
        : ratio < 85
          ? "Effective"
          : "Highly Effective (ZCP Standard)";

    return {
      totalCollected: fallbackCollected,
      totalDisbursed,
      totalMustahik,
      totalDistributedMustahik: totalMustahik,
      totalMuzakki,
      ratio,
      category,
    };
  }, [serverAcr, districts]);

  const handleCopySerial = (serial: string) => {
    navigator.clipboard?.writeText(serial).catch(() => {});

    triggerToast(`Nomor seri ${serial} disalin ke papan klip.`);
  };

  const toastEl = toastMessage ? (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 bottom-5 z-50 max-w-sm rounded-[10px] border border-white/15 bg-[#18120E] px-4 py-3 text-[13px] font-medium text-white shadow-xl"
    >
      {toastMessage}
    </div>
  ) : null;

  // Halaman rincian Pemalang.
  if (pathname.startsWith("/pemalang")) {
    return (
      <>
        <PemalangDistrictsPage
          districts={districts}
          subRegions={subRegions}
          recentDistributions={recentDistributions}
          monthly={monthly}
          acrMetrics={acrMetrics}
          status={summaryStatus}
          isRefreshing={isRefreshingPublic}
          onRefresh={syncPublicData}
          onNavigate={navigate}
        />

        {toastEl}
      </>
    );
  }

  // Halaman admin.
  if (pathname.startsWith("/admin")) {
    return (
      <>
        <AdminDashboardPage
          authUser={adminUser}
          onAuthChange={setAdminUser}
          districts={districts}
          stories={stories}
          onRefreshPublicData={syncPublicData}
          onNavigate={navigate}
          onToast={triggerToast}
        />

        {toastEl}
      </>
    );
  }

  const featuredMoment =
    stories[featuredStoryIdx] || stories[0] || DISTRIBUTION_MOMENTS[0];

  const activeChapterMeta =
    SECTION_META.find((section) => section.id === activeSectionId) ||
    SECTION_META[0];

  // Landing page.
  return (
    <div
      id="top"
      className="min-h-screen bg-white font-figtree text-[#18181B] selection:bg-[#EA580C] selection:text-white"
    >
      <DynamicIslandNav
        showStickyRail={showStickyRail}
        activeSectionId={activeSectionId}
        activeChapterMeta={activeChapterMeta}
        acrRatio={acrMetrics.ratio}
        personalBszCount={personalBszRecords.length}
        progressBarRef={progressBarRef}
        onOpenPortal={() => setActiveOverlayView("portal")}
      />

      <HeroSection
        heroRevealed={heroRevealed}
        reducedMotion={reducedMotion}
        heroImgRef={heroImgRef}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((previous) => !previous)}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        adminUser={adminUser}
        personalBszCount={personalBszRecords.length}
        acrRatio={acrMetrics.ratio}
        onNavigate={navigate}
        onOpenOverlay={(view) => setActiveOverlayView(view)}
      />

      <PenghimpunanSection
        districts={districts}
        onBszIssued={(record) => {
          setSessionBszRecords((previous) => [record, ...previous]);

          setVerifySerialInput(record.serial);
        }}
        onSyncPublicData={syncPublicData}
        onOpenVerify={(serial) => {
          setVerifySerialInput(serial);
          setActiveOverlayView("verify");
        }}
        onCopySerial={handleCopySerial}
        onToast={triggerToast}
      />

      <SawNarrativeSection />

      <PenyaluranSection
        stories={stories}
        featuredStoryIdx={featuredStoryIdx}
        featuredMoment={featuredMoment}
        onSelectStoryIdx={setFeaturedStoryIdx}
        onOpenMomentModal={setSelectedMomentModal}
      />

      <PemalangSummarySection
        monthly={monthly}
        status={summaryStatus}
        acrMetrics={acrMetrics}
        subRegions={subRegions}
        onNavigate={navigate}
      />

      <FooterSection
        verifySerialInput={verifySerialInput}
        onChangeVerifySerial={setVerifySerialInput}
        onOpenOverlay={(view) => setActiveOverlayView(view)}
        onNavigate={navigate}
        onScrollToTop={() =>
          window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth",
          })
        }
      />

      {toastEl}

      <LandingModals
        selectedMomentModal={selectedMomentModal}
        onCloseMomentModal={() => setSelectedMomentModal(null)}
        activeOverlayView={activeOverlayView}
        onChangeOverlayView={setActiveOverlayView}
        verifySerialInput={verifySerialInput}
        onChangeVerifySerial={setVerifySerialInput}
        isVerifyingBsz={isVerifyingBsz}
        verifiedApiRecord={verifiedApiRecord}
        muzakkiUser={muzakkiUser}
        onMuzakkiAuthChange={(user, records) => {
          setMuzakkiUser(user);
          setAccountBszRecords(records);
        }}
        personalBszRecords={personalBszRecords}
        onNavigate={navigate}
        onToast={triggerToast}
      />
    </div>
  );
}
