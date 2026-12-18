export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'http://127.0.0.1:8000/api/v1';

const ADMIN_TOKEN_KEY = 'sizakatmu_admin_token';
const MUZAKKI_TOKEN_KEY = 'sizakatmu_muzakki_token';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'amil' | 'muzakki';
}

export const getAdminToken = (): string | null => {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setAdminToken = (token: string | null) => {
  try {
    if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Storage access can throw in restricted or private browser modes.
  }
};

export const getMuzakkiToken = (): string | null => {
  try {
    return window.localStorage.getItem(MUZAKKI_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setMuzakkiToken = (token: string | null) => {
  try {
    if (token) window.localStorage.setItem(MUZAKKI_TOKEN_KEY, token);
    else window.localStorage.removeItem(MUZAKKI_TOKEN_KEY);
  } catch {
    // Storage access can throw in restricted or private browser modes.
  }
};

async function apiFetchWithStatus<T>(
  path: string,
  options?: RequestInit & { authScope?: 'admin' | 'muzakki' }
): Promise<{ ok: boolean; status: number; body: T | null }> {
  try {
    const token =
      options?.authScope === 'admin'
        ? getAdminToken()
        : options?.authScope === 'muzakki'
        ? getMuzakkiToken()
        : null;

    const isFormData = options?.body instanceof FormData;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...headers,
        ...((options?.headers as Record<string, string>) || {}),
      },
    });
    const body = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, body };
  } catch {
    return { ok: false, status: 0, body: null };
  }
}

async function apiFetch<T>(
  path: string,
  options?: RequestInit & { authScope?: 'admin' | 'muzakki' }
): Promise<T | null> {
  const { ok, body } = await apiFetchWithStatus<T>(path, options);
  return ok ? body : null;
}

export interface ApiDistrictItem {
  id: string;
  name: string;
  subRegion: 'Timur' | 'Tengah' | 'Selatan';
  mustahikCount: number;
  distributedCount?: number;
  readyCount?: number;
  disbursedAmount: number;
  collectedAmount?: number;
  muzakkiCount: number;
  allocationShare: number;
  priorityStar: boolean;
  leadProgram?: string;
  ashnafBreakdown: string;
}

export interface ApiSubRegionSummary {
  name: 'Timur' | 'Tengah' | 'Selatan';
  districtCount: number;
  disbursedAmount: number;
  collectedAmount: number;
  mustahikCount: number;
  distributedCount: number;
}

export interface ApiPublicDistribution {
  id: number;
  districtId: string;
  districtName: string;
  subRegion: string;
  ashnaf: string;
  amount: number;
  fieldNote: string;
  distributedAt: string;
}

export interface MonthlyZakat {
  period: string;
  collected: number;
  disbursed: number;
}

export interface ApiTransparencyResponse {
  status: string;
  data: {
    acr: {
      totalCollected: number;
      totalDisbursed: number;
      totalMustahik: number;
      totalDistributedMustahik?: number;
      totalMuzakki: number;
      ratio: number;
      category: string;
    };
    monthly?: MonthlyZakat[];
    subRegions?: ApiSubRegionSummary[];
    districts: ApiDistrictItem[];
    recentDistributions?: ApiPublicDistribution[];
  };
}

export interface ApiMustahikRow {
  id: string;
  db_id?: number;
  rank?: number;
  name: string;
  districtId: string;
  districtName: string;
  ashnaf: string;
  c1_income: number;
  c1Tier?: number;
  umkRatioPct?: number;
  incomePerCapita?: number;
  eligibilityStatus?: string;
  eligibilityLevel?: 'priority' | 'eligible' | 'info' | 'warning';
  c2_dependents: number;
  c3_house: number;
  c4_vulnerable: number;
  c5_urgency: number;
  recommendedGrant: number;
  status: 'Siap Salur' | 'Tersalurkan';
  disbursedNote: string;
  r?: {
    r1: number;
    r2: number;
    r3: number;
    r4: number;
    r5: number;
  };
  preferenceV?: number;
}

export interface ApiSpkResponse {
  status: string;
  data: {
    benchmark?: {
      umkAmount: number;
      povertyLinePerCapita: number;
      referenceLabel: string;
    };
    raw_weights: { c1: number; c2: number; c3: number; c4: number; c5: number };
    normalized_weights: { c1: number; c2: number; c3: number; c4: number; c5: number };
    ranked: ApiMustahikRow[];
  };
}

export interface ApiAdminDistribution {
  id: number;
  batchCode: string | null;
  mustahikCode: string | null;
  mustahikName: string | null;
  ashnaf: string | null;
  districtId: string | null;
  districtName: string | null;
  amilId?: number | null;
  amilName?: string;
  amilEmail?: string | null;
  amilRole?: string | null;
  amount: number;
  fieldNote: string | null;
  status: string;
  distributedAt: string | null;
}

export interface ApiAmilAccount {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'amil';
  distributionsCount: number;
  totalDisbursed: number;
  createdAt: string;
}

export interface ApiStoryItem {
  id?: number;
  code: string;
  ashnaf: string;
  region: string;
  amount: string;
  title: string;
  description: string;
  fieldNote: string;
  beneficiariesCount: string;
  targetSubRegion: 'Timur' | 'Tengah' | 'Selatan';
  image: string;
  fallbackBg: string;
}

export interface ApiBszRecord {
  serial: string;
  muzakkiName: string;
  district: string;
  zakatType: string;
  amount: number;
  paymentMethod: string;
  date: string;
  status: 'Terkumpul' | 'Tersalurkan';
  allocatedTo: string;
  pdfUrl?: string;
}

export const backendApi = {
  loginAdmin: (email: string, password: string) =>
    apiFetch<{ status: string; data: { token: string; user: AuthUser } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, scope: 'admin_amil' }),
    }),
  meAdmin: () => apiFetch<{ status: string; data: AuthUser }>('/auth/me', { authScope: 'admin' }),
  logoutAdmin: () =>
    apiFetch<{ status: string }>('/auth/logout', { method: 'POST', authScope: 'admin' }),

  loginMuzakki: (email: string, password: string) =>
    apiFetch<{ status: string; data: { token: string; user: AuthUser } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, scope: 'muzakki' }),
    }),
  meMuzakki: () =>
    apiFetch<{ status: string; data: AuthUser }>('/auth/me', { authScope: 'muzakki' }),
  logoutMuzakki: () =>
    apiFetch<{ status: string }>('/auth/logout', { method: 'POST', authScope: 'muzakki' }),

  getTransparency: () => apiFetch<ApiTransparencyResponse>('/transparency/summary'),
  getStories: () => apiFetch<{ status: string; data: ApiStoryItem[] }>('/stories'),
  verifyBsz: (serial: string) =>
    apiFetch<{ status: string; valid: boolean; data?: ApiBszRecord }>(
      `/bsz/verify/${encodeURIComponent(serial.trim())}`
    ),
  getBszPdfUrl: (serial: string) => `${API_BASE_URL}/bsz/${encodeURIComponent(serial)}/pdf`,

  checkoutZakat: (payload: {
    muzakki_name: string;
    district_slug: string;
    zakat_type: string;
    amount: number;
    payment_method: string;
    simulate_paid: boolean;
  }) =>
    apiFetch<{ status: string; data: { bsz: ApiBszRecord } }>('/zakat/checkout', {
      method: 'POST',
      authScope: getMuzakkiToken() ? 'muzakki' : undefined,
      body: JSON.stringify(payload),
    }),
  getMyTransactions: () =>
    apiFetch<{ status: string; data: ApiBszRecord[] }>('/muzakki/transactions', {
      authScope: 'muzakki',
    }),

  getSpkEvaluate: (weights?: { c1: number; c2: number; c3: number; c4: number; c5: number }) => {
    const qs = weights
      ? `?c1=${weights.c1}&c2=${weights.c2}&c3=${weights.c3}&c4=${weights.c4}&c5=${weights.c5}`
      : '';
    return apiFetch<ApiSpkResponse>(`/spk/evaluate${qs}`, { authScope: 'admin' });
  },
  updateCriteriaWeights: (payload: {
    c1: number;
    c2: number;
    c3: number;
    c4: number;
    c5: number;
  }) =>
    apiFetch<{ status: string; message: string; data: ApiSpkResponse['data'] }>('/spk/criteria', {
      method: 'PUT',
      authScope: 'admin',
      body: JSON.stringify(payload),
    }),
  createMustahik: (payload: {
    full_name: string;
    district_slug: string;
    ashnaf_category: string;
    recommended_grant: number;
    c1_income: number;
    c2_dependents: number;
    c3_house: number;
    c4_vulnerable: number;
    c5_urgency: number;
  }) =>
    apiFetch<{ status: string; message: string; data: { spk: ApiSpkResponse['data'] } }>(
      '/mustahiks',
      {
        method: 'POST',
        authScope: 'admin',
        body: JSON.stringify(payload),
      }
    ),
  updateMustahik: (
    code: string,
    payload: {
      full_name: string;
      district_slug: string;
      ashnaf_category: string;
      recommended_grant: number;
      c1_income: number;
      c2_dependents: number;
      c3_house: number;
      c4_vulnerable: number;
      c5_urgency: number;
    }
  ) =>
    apiFetch<{ status: string; message: string; data: { spk: ApiSpkResponse['data'] } }>(
      `/mustahiks/${encodeURIComponent(code)}`,
      {
        method: 'PUT',
        authScope: 'admin',
        body: JSON.stringify(payload),
      }
    ),
  deleteMustahik: (code: string) =>
    apiFetch<{ status: string; message: string; data: { spk: ApiSpkResponse['data'] } }>(
      `/mustahiks/${encodeURIComponent(code)}`,
      {
        method: 'DELETE',
        authScope: 'admin',
      }
    ),

  getDistributions: () =>
    apiFetch<{ status: string; data: ApiAdminDistribution[] }>('/distributions', {
      authScope: 'admin',
    }),
  confirmDistribution: (payload: { mustahik_code: string; field_note: string }) =>
    apiFetch<{ status: string; message: string }>('/distributions/confirm', {
      method: 'POST',
      authScope: 'admin',
      body: JSON.stringify(payload),
    }),
  revertDistribution: (id: number) =>
    apiFetchWithStatus<{ status: string; message?: string }>(`/distributions/${id}`, {
      method: 'DELETE',
      authScope: 'admin',
    }),

  getAmilAccounts: () =>
    apiFetch<{ status: string; data: ApiAmilAccount[] }>('/amils', {
      authScope: 'admin',
    }),
  createAmilAccount: (payload: { name: string; email: string; password: string }) =>
    apiFetchWithStatus<{ status: string; message?: string; data?: ApiAmilAccount }>('/amils', {
      method: 'POST',
      authScope: 'admin',
      body: JSON.stringify(payload),
    }),
  deleteAmilAccount: (id: number) =>
    apiFetchWithStatus<{ status: string; message?: string }>(`/amils/${id}`, {
      method: 'DELETE',
      authScope: 'admin',
    }),

  // Uses POST for multipart update because PHP does not parse files on native PUT.
  createStory: (formData: FormData) =>
    apiFetch<{ status: string; message: string; data: ApiStoryItem }>('/stories', {
      method: 'POST',
      authScope: 'admin',
      body: formData,
    }),
  updateStory: (id: number, formData: FormData) =>
    apiFetch<{ status: string; message: string; data: ApiStoryItem }>(`/stories/${id}`, {
      method: 'POST',
      authScope: 'admin',
      body: formData,
    }),
  deleteStory: (id: number) =>
    apiFetch<{ status: string; message: string }>(`/stories/${id}`, {
      method: 'DELETE',
      authScope: 'admin',
    }),
};
