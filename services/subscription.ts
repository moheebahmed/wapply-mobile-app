const API_BASE_URL = 'https://web.wapply.ai/api/v1';

export interface Plan {
  id: number;
  name: string; 
  slug: string;
  monthly_price: number;
  yearly_price: number;
  features: string[];
  limits: {
    chatbots: number;
    leads: number;
    messages: number;
  };
}

export interface Subscription {
  id: number;
  status: string;
  billing_cycle: string;
  current_period_ends_at: string;
  plan: Plan;
}

export interface SubscriptionData {
  subscription: Subscription;
  plans: Plan[];
}

export async function getSubscription(
  token: string
): Promise<{ success: true; data: SubscriptionData } | { success: false; error: { message: string; status: number } }> {
  try {
    const response = await fetch(`${API_BASE_URL}/subscription`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const json = await response.json();

    if (response.status === 401) {
      return { success: false, error: { message: 'Unauthenticated.', status: 401 } };
    }

    if (!response.ok) {
      return { success: false, error: { message: json.message || 'Failed to load subscription', status: response.status } };
    }

    return { success: true, data: json.data };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { success: false, error: { message, status: 0 } };
  }
}