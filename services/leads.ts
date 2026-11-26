export interface Lead {
  id: number;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  chatbot_id: number;
  [key: string]: any;
}

export interface LeadsResponse {
  success: boolean;
  message: string;
  data: Lead[] | {
    data: Lead[];
    current_page: number;
    per_page: number;
    total: number;
    [key: string]: any;
  };
  meta?: {
    current_page: number;
    per_page: number;
    total: number;
  };
}

export interface LeadDetailResponse {
  success: boolean;
  message: string;
  data: Lead & {
    chatbot?: {
      id: number;
      name: string;
      [key: string]: any;
    };
  };
}

export interface UpdateLeadRequest {
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = 'https://web.wapply.ai/api/v1';

export async function getLeads(
  token: string,
  filters?: {
    status?: string;
    chatbot_id?: number;
    q?: string;
    per_page?: number;
  }
): Promise<{ success: true; data: Lead[]; meta?: any } | { success: false; error: ApiError }> {
  try {
    const queryParams = new URLSearchParams();

    if (filters?.status) {
      queryParams.append('status', filters.status);
    }
    if (filters?.chatbot_id) {
      queryParams.append('chatbot_id', filters.chatbot_id.toString());
    }
    if (filters?.q) {
      queryParams.append('q', filters.q);
    }
    queryParams.append('per_page', (filters?.per_page || 20).toString());

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/leads${queryString ? '?' + queryString : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data: LeadsResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to fetch leads',
          status: response.status,
        },
      };
    }

    // Handle paginated response format
    let leadsArray: Lead[] = [];
    if (data.data) {
      if (Array.isArray(data.data)) {
        // Direct array
        leadsArray = data.data;
      } else if (typeof data.data === 'object' && 'data' in data.data && Array.isArray((data.data as any).data)) {
        // Paginated format: { data: { data: [...], current_page, ... } }
        leadsArray = (data.data as any).data;
      }
    }

    return {
      success: true,
      data: leadsArray,
      meta: (typeof data.data === 'object' && 'current_page' in data.data) ? (data.data as any) : data.meta,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      success: false,
      error: {
        message,
        status: 0,
      },
    };
  }
}

export async function getLeadDetail(
  token: string,
  leadId: number
): Promise<{ success: true; data: any } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data: LeadDetailResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to fetch lead',
          status: response.status,
        },
      };
    }

    return {
      success: true,
      data: data.data,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      success: false,
      error: {
        message,
        status: 0,
      },
    };
  }
}

export async function updateLeadStatus(
  token: string,
  leadId: number,
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
): Promise<{ success: true; data: any } | { success: false; error: ApiError }> {
  try {
    const payload: UpdateLeadRequest = { status };

    const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
      method: 'PATCH',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to update lead',
          status: response.status,
        },
      };
    }

    return {
      success: true,
      data: data.data || data,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      success: false,
      error: {
        message,
        status: 0,
      },
    };
  }
}