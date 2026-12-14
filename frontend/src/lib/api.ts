export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'http://127.0.0.1:8000/api/v1';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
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
  confirmDistribution: (payload: { mustahik_code: string; field_note: string }) =>
    apiFetch<{ status: string; message: string }>('/distributions/confirm', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getBszPdfUrl: (serial: string) => `${API_BASE_URL}/bsz/${encodeURIComponent(serial)}/pdf`,
};
