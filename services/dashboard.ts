const API_BASE_URL = 'https://web.wapply.ai/api/v1';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DashboardData {
  counts: {
    chatbots:           number;
    published_chatbots: number;
    leads:              number;
    conversations:      number;
  };
  usage: {
    leads:    number;
    messages: number;
  };
  subscription: {
    id:                       number;
    status:                   string;
    billing_cycle:            string;
    current_period_ends_at:   string;
    current_period_starts_at: string;
    plan: {
      id:            number;
      name:          string;
      slug:          string;
      description:   string;
      monthly_price: string;
      yearly_price:  string;
      currency:      string;
      limits: {
        chatbots: number;
        leads:    number;
        messages: number;
      };
      features: {
        id:      number;
        key:     string;
        enabled: boolean;
      }[];
    };
  };
  recent_chatbots: {
    id:     number;
    name:   string;
    status: string;
  }[];
  recent_leads: {
    id:         number;
    name:       string;
    email:      string;
    created_at: string;
  }[];
}

export interface ApiError {
  message: string;
  status:  number;
}

// ── Get Dashboard ─────────────────────────────────────────────────────────────

export async function getDashboard(
  token: string
): Promise<
  { success: true; data: DashboardData } |
  { success: false; error: ApiError }
> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard`, {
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

    if (!response.ok) {
      return {
        success: false,
        error: { message: json.message || 'Failed to fetch dashboard', status: response.status },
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
