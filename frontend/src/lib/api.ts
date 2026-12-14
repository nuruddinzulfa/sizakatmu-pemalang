export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'http://127.0.0.1:8000/api/v1';

const TOKEN_STORAGE_KEY = 'sizakatmu_amil_token';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'amil';
}

export const getStoredAuthToken = (): string | null => {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredAuthToken = (token: string | null) => {
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

async function apiFetch<T>(
  path: string,
  options?: RequestInit & { auth?: boolean }
): Promise<T | null> {
  try {
    const token = options?.auth ? getStoredAuthToken() : null;
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers || {}),
      },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface ApiTransparencyResponse {
  status: string;
  data: {
    acr: {
      totalCollected: number;
      totalDisbursed: number;
      totalMustahik: number;
      totalMuzakki: number;
      ratio: number;
      category: string;
    };
    districts: Array<{
      id: string;
      name: string;
      subRegion: 'Timur' | 'Tengah' | 'Selatan';
      mustahikCount: number;
      disbursedAmount: number;
      muzakkiCount: number;
      allocationShare: number;
      priorityStar: boolean;
      leadProgram: string;
      ashnafBreakdown: string;
    }>;
  };
}

export interface ApiSpkResponse {
  status: string;
  data: {
    ranked: Array<{
      id: string;
      name: string;
      districtId: string;
      districtName: string;
      ashnaf: string;
      c1_income: number;
      c2_dependents: number;
      c3_house: number;
      c4_vulnerable: number;
      c5_urgency: number;
      recommendedGrant: number;
      status: 'Siap Salur' | 'Tersalurkan';
      disbursedNote: string;
    }>;
  };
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
  login: (email: string, password: string) =>
    apiFetch<{ status: string; data: { token: string; user: AuthUser } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => apiFetch<{ status: string; data: AuthUser }>('/auth/me', { auth: true }),
  logout: () => apiFetch<{ status: string }>('/auth/logout', { method: 'POST', auth: true }),
  getTransparency: () => apiFetch<ApiTransparencyResponse>('/transparency/summary'),
  getSpkEvaluate: () => apiFetch<ApiSpkResponse>('/spk/evaluate'),
  getTransactions: () => apiFetch<{ status: string; data: ApiBszRecord[] }>('/muzakki/transactions'),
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
    apiFetch<{ status: string; message: string; data: { spk: ApiSpkResponse['data'] } }>('/mustahiks', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  updateCriteriaWeights: (payload: { c1: number; c2: number; c3: number; c4: number; c5: number }) =>
    apiFetch<{ status: string; message: string }>('/spk/criteria', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(payload),
    }),
  confirmDistribution: (payload: { mustahik_code: string; field_note: string }) =>
    apiFetch<{ status: string; message: string }>('/distributions/confirm', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  getBszPdfUrl: (serial: string) => `${API_BASE_URL}/bsz/${encodeURIComponent(serial)}/pdf`,
};
