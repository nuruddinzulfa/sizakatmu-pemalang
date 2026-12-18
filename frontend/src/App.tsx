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
  { id: "penghimpunan", num: "01", label: "Penghimpunan" },
  { id: "prioritas-saw", num: "02", label: "Alur SPK SAW" },
  { id: "penyaluran", num: "03", label: "Dokumentasi" },
  { id: "pemalang", num: "04", label: "Pemalang" },
];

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

  // Scoped strictly to the current browser session or authenticated Muzakki account.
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
  const [serverAcr, setServerAcr] = useState<{
    totalCollected: number;
    totalDisbursed: number;
    totalMustahik: number;
    totalDistributedMustahik: number;
    totalMuzakki: number;
    ratio: number;
    category: string;
  } | null>(null);
  const [stories, setStories] = useState<ApiStoryItem[]>(DISTRIBUTION_MOMENTS);
  const [featuredStoryIdx, setFeaturedStoryIdx] = useState(0);
  const [isRefreshingPublic, setIsRefreshingPublic] = useState(false);

  const triggerToast = useCallback((text: string) => setToastMessage(text), []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHeroRevealed(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveOverlayView(null);
        setSelectedMomentModal(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Mutates transform refs directly in rAF to avoid React re-renders on every scroll frame.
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
      for (let i = SECTION_META.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_META[i].id);
        if (el && el.offsetTop <= probeOffset) {
          if (SECTION_META[i].id !== lastSection) {
            lastSection = SECTION_META[i].id;
            setActiveSectionId(SECTION_META[i].id);
          }
          break;
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion, pathname]);

  const [monthly, setMonthly] = useState<MonthlyZakat[]>();
  const [summaryStatus, setSummaryStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const requestId = useRef(0);

  const pendingTransparency = useRef(false);
  const syncTransparency = useCallback(async () => {
    pendingTransparency.current = true;
    const id = ++requestId.current;
    const response = await backendApi.getTransparency();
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
        (r) => !Number.isFinite(r.disbursedAmount) || r.disbursedAmount < 0,
      ) ||
      regions.reduce((sum, r) => sum + r.disbursedAmount, 0) !==
        data.acr.totalDisbursed
    ) {
      setSummaryStatus("error");
      return;
    }

    if (data.districts?.length) setDistricts(data.districts);
    setMonthly(data.monthly);
    setSubRegions(regions);
    setRecentDistributions(data.recentDistributions ?? []);
    setServerAcr({
      ...data.acr,
      totalDistributedMustahik:
        data.acr.totalDistributedMustahik ??
        regions.reduce((sum, r) => sum + r.distributedCount, 0),
    });
    setSummaryStatus("ready");
  }, []);

  const syncPublicData = useCallback(async () => {
    setIsRefreshingPublic(true);
    try {
      const [, storiesRes] = await Promise.all([
        syncTransparency(),
        backendApi.getStories(),
      ]);
      if (storiesRes?.data?.length) setStories(storiesRes.data);
    } finally {
      setIsRefreshingPublic(false);
    }
  }, [syncTransparency]);

  useEffect(() => {
    if (pathname !== "/") return;
    const refresh = () => {
      if (!document.hidden && !pendingTransparency.current)
        void syncTransparency();
    };
    const timer = window.setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [pathname, syncTransparency]);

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
        const [meMuz, myTx] = await Promise.all([
          backendApi.meMuzakki(),
          backendApi.getMyTransactions(),
        ]);
        if (active && meMuz?.data) setMuzakkiUser(meMuz.data);
        if (active && myTx?.data) setAccountBszRecords(myTx.data);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, [syncPublicData]);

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
      const res = await backendApi.verifyBsz(clean);
      if (cancelled) return;
      if (res?.valid && res.data) {
        setVerifiedApiRecord(res.data);
      } else {
        const localMatch =
          [
            ...sessionBszRecords,
            ...accountBszRecords,
            ...INITIAL_BSZ_RECORDS,
          ].find((r) => r.serial.toUpperCase() === clean.toUpperCase()) || null;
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

  useEffect(() => {
    if (featuredStoryIdx >= stories.length && stories.length > 0)
      setFeaturedStoryIdx(0);
  }, [stories.length, featuredStoryIdx]);

  const personalBszRecords = useMemo(() => {
    const map = new Map<string, ApiBszRecord>();
    [...sessionBszRecords, ...accountBszRecords].forEach((r) => {
      if (!map.has(r.serial)) map.set(r.serial, r);
    });
    return Array.from(map.values());
  }, [sessionBszRecords, accountBszRecords]);

  const acrMetrics = useMemo(() => {
    if (serverAcr) return serverAcr;
    const totalDisbursed = districts.reduce(
      (sum, d) => sum + d.disbursedAmount,
      0,
    );
    const totalMustahik = districts.reduce(
      (sum, d) => sum + d.mustahikCount,
      0,
    );
    const totalMuzakki = districts.reduce((sum, d) => sum + d.muzakkiCount, 0);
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
      className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-[10px] bg-[#18120E] text-white text-[13px] font-medium shadow-xl border border-white/15"
    >
      {toastMessage}
    </div>
  ) : null;

  if (pathname.startsWith("/pemalang")) {
    return (
      <>
        <PemalangDistrictsPage
          districts={districts}
          subRegions={subRegions}
          recentDistributions={recentDistributions}
          acrMetrics={acrMetrics}
          isRefreshing={isRefreshingPublic}
          onRefresh={syncPublicData}
          onNavigate={navigate}
        />
        {toastEl}
      </>
    );
  }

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
    SECTION_META.find((c) => c.id === activeSectionId) || SECTION_META[0];

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FFFFFF] text-[#18181B] font-figtree selection:bg-[#EA580C] selection:text-white"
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
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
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
          setSessionBszRecords((prev) => [record, ...prev]);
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
        onScrollToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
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
