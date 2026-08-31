export interface LoginRequest {
  email: string;
  password: string;
  device_name: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  company_name?: string;
  device_name: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    challenge_id?: string;
    purpose?: 'login' | 'register';
    email_masked?: string;
    expires_in?: number;
    user?: {
      id: number;
      name: string;
      email: string;
      email_verified_at?: string;
    };
    token?: string;
    token_type?: string;
  };
}

export interface OtpVerifyRequest {
  challenge_id: string;
  code: string;
}

export interface OtpResendRequest {
  challenge_id: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = 'https://web.wapply.ai/api/v1';

export async function loginUser(
  email: string,
  password: string
): Promise<{ success: true; data: AuthResponse['data'] } | { success: false; error: ApiError }> {
  try {
    const payload: LoginRequest = {
      email,
      password,
      device_name: 'mobile-app',
    };

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Login failed',
          status: response.status,
        },
      };
    }

    if (data.success && data.data) {
      return {
        success: true,
        data: data.data,
      };
    }

    return {
      success: false,
      error: {
        message: data.message || 'Login failed',
        status: response.status,
      },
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

export async function registerUser(
  name: string,
  email: string,
  password: string,
  companyName?: string
): Promise<{ success: true; data: AuthResponse['data'] } | { success: false; error: ApiError }> {
  try {
    const payload: RegisterRequest = {
      name,
      email,
      password,
      device_name: 'mobile-app',
    };

    // Only add company_name if it's provided and not empty
    if (companyName && companyName.trim()) {
      payload.company_name = companyName.trim();
    }

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Registration failed',
          status: response.status,
        },
      };
    }

    if (data.success && data.data) {
      return {
        success: true,
        data: data.data,
      };
    }

    return {
      success: false,
      error: {
        message: data.message || 'Registration failed',
        status: response.status,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    console.error('Register error:', err);
    return {
      success: false,
      error: {
        message,
        status: 0,
      },
    };
  }
}

export async function verifyOtp(
  challengeId: string,
  code: string
): Promise<{ success: true; data: AuthResponse['data'] } | { success: false; error: ApiError }> {
  try {
    const payload: OtpVerifyRequest = {
      challenge_id: challengeId,
      code,
    };

    const response = await fetch(`${API_BASE_URL}/auth/otp/verify`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'OTP verification failed',
          status: response.status,
        },
      };
    }

    if (data.success && data.data) {
      return {
        success: true,
        data: data.data,
      };
    }

    return {
      success: false,
      error: {
        message: data.message || 'OTP verification failed',
        status: response.status,
      },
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

export async function resendOtp(
  challengeId: string
): Promise<{ success: true; data: AuthResponse['data'] } | { success: false; error: ApiError }> {
  try {
    const payload: OtpResendRequest = {
      challenge_id: challengeId,
    };

    const response = await fetch(`${API_BASE_URL}/auth/otp/resend`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Resend failed',
          status: response.status,
        },
      };
    }

    if (data.success && data.data) {
      return {
        success: true,
        data: data.data,
      };
    }

    return {
      success: false,
      error: {
        message: data.message || 'Resend failed',
        status: response.status,
      },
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

export async function getCurrentUser(
  token: string
): Promise<{ success: true; data: any } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/user`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      return {
        success: false,
        error: {
          message: 'Unauthenticated. Please log in again.',
          status: 401,
        },
      };
    }

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to fetch user',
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
