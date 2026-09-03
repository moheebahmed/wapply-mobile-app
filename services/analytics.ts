const API_BASE_URL = 'https://web.wapply.ai/api/v1';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AnalyticsData {
  period: {
    from: string;
    to:   string;
    days: number;
  };
  totals: {
    conversations: number;
    leads:         number;
  };
  chatbots: {
    id:            number;
    name:          string;
    conversations: number;
    leads:         number;
  }[];
  daily: {
    date:          string;
    conversations: number;
    leads:         number;
  }[];
}

export interface ApiError {
  message: string;
  status:  number;
}

// ── Get Analytics ─────────────────────────────────────────────────────────────

export async function getAnalytics(
  token: string,
  days: number = 30
): Promise<
  { success: true; data: AnalyticsData } |
  { success: false; error: ApiError }
> {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics?days=${days}`, {
      method: 'GET',
      headers: {
        'Accept':        'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      return {
        success: false,
        error: { message: 'Unauthenticated. Please log in again.', status: 401 },
      };
    }

    const json = await response.json();

    console.log('Analytics API response:', JSON.stringify(json, null, 2));

    if (!response.ok) {
      return {
        success: false,
        error: { message: json.message || 'Failed to fetch analytics', status: response.status },
      };
    }

    return {
      success: true,
      data: json.data,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      success: false,
      error: { message, status: 0 },
    };
  }
}
