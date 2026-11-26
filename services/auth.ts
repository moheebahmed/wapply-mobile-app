import { SafeAreaInsetsContext } from "react-native-safe-area-context";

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
    // console.error('Register error:', err);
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

export async function forgotPassword(
  email: string
): Promise<{ success: true; message: string } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to send password reset email',
          status: response.status,
        },
      };
    }

    // API always returns neutral success response to prevent account enumeration
    return {
      success: true,
      message: data.message || 'If an account exists with this email, you will receive a password reset link.',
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

export interface ResetPasswordRequest {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}

export async function resetPassword(
  email: string,
  resetToken: string,
  password: string,
  passwordConfirmation: string
): Promise<{ success: true; data: any } | { success: false; error: ApiError }> {
  try {
    const payload: ResetPasswordRequest = {
      email,
      token: resetToken,
      password,
      password_confirmation: passwordConfirmation,
    };

    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to reset password',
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

export async function logout(
  token: string
): Promise<{ success: true; message: string } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.status === 401) {
      return {
        success: false,
        error: {
          message: 'Unauthenticated. Please log in again.',
          status: 401,
        },
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to logout',
          status: response.status,
        },
      };
    }

    return {
      success: true,
      message: data.message || 'Logged out successfully',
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

export async function logoutAll(
  token: string
): Promise<{ success: true; message: string } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout-all`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.status === 401) {
      return {
        success: false,
        error: {
          message: 'Unauthenticated. Please log in again.',
          status: 401,
        },
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to logout from all devices',
          status: response.status,
        },
      };
    }

    return {
      success: true,
      message: data.message || 'Logged out from all devices successfully',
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

export async function createPortalLink(
  token: string,
  destination?: string
): Promise<{ success: true; redirect_url: string } | { success: false; error: ApiError }> {
  try {
    const body: any = {};
    if (destination) body.destination = destination;

    const response = await fetch(`${API_BASE_URL}/app/portal-link`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to create portal link',
          status: response.status,
        },
      };
    }

    if (data.success && data.data?.redirect_url) {
      return {
        success: true,
        redirect_url: data.data.redirect_url,
      };
    }

    return {
      success: false,
      error: { message: 'Invalid response from server', status: 0 },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { success: false, error: { message, status: 0 } };
  }
}

export async function updateProfile(
  token: string,
  payload: { name?: string; email?: string; avatar?: string; timezone?: string }
): Promise<{ success: true; data: any } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/user`, {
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
          message: data.message || 'Failed to update profile',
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
    return { success: false, error: { message, status: 0 } };
  }
}

export async function changePassword(
  token: string,
  currentPassword: string,
  newPassword: string,
  newPasswordConfirmation: string
): Promise<{ success: true; message: string } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(`${API_BASE_URL}/user/password`, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      }),
    });
    console.log()
    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          message: data.message || 'Failed to change password',
          status: response.status,
        },
      };
    }

    return {
      success: true,
      message: data.message || 'Password changed successfully',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { success: false, error: { message, status: 0 } };
  }
}