export interface LoginPayload {
  mail: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  mail: string;
  password: string;
  role: string;
  department: string;
}

export interface UserResponseDTO {
  userId: string;
  name: string;
  mail: string;
  role: string;
  department: string;
  status?: string;
  savedPaperIds?: string[];
  createdAt?: string;
}

export interface AuthResponseDTO {
  tokenType: string;
  accessToken: string;
  user: UserResponseDTO;
}

// Target Spring Boot backend at http://localhost:8080 or environment override
const BACKEND_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function loginApi(payload: LoginPayload): Promise<AuthResponseDTO> {
  const primaryUrl = `${BACKEND_BASE}/api/auth/login`;
  let response: Response | null = null;
  let lastError: any = null;

  // 1. Try direct request to backend (http://localhost:8080/api/auth/login)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    response = await fetch(primaryUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
  } catch (err: any) {
    lastError = err;
  }

  // 2. Fallback to relative endpoint (/api/auth/login) via Express proxy if direct call failed
  if (!response) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
    } catch (err: any) {
      console.error('Login fetch error:', err);
      if (err.name === 'AbortError') {
        throw new Error('Connection timed out. Please check if the Spring Boot backend is running on http://localhost:8080.');
      }
      throw new Error('Unable to connect to Spring Boot backend at http://localhost:8080.');
    }
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.message || data?.error || 'Invalid email or password.';
    throw new Error(errorMsg);
  }

  return data as AuthResponseDTO;
}

export async function registerApi(payload: RegisterPayload): Promise<AuthResponseDTO> {
  const primaryUrl = `${BACKEND_BASE}/api/auth/register`;
  let response: Response | null = null;

  // 1. Try direct request to backend (http://localhost:8080/api/auth/register)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    response = await fetch(primaryUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
  } catch (err: any) {
    // Fallback to relative proxy
  }

  // 2. Fallback to relative endpoint (/api/auth/register) via Express proxy if direct call failed
  if (!response) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error('Connection timed out. Please check if the Spring Boot backend is running on http://localhost:8080.');
      }
      throw new Error('Unable to connect to Spring Boot backend at http://localhost:8080.');
    }
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (data?.message?.toLowerCase().includes('email already in use') || data?.message?.toLowerCase().includes('mail')) {
      throw new Error('Email already in use');
    }
    if (data?.details) {
      const fieldErrors = Object.values(data.details).join(', ');
      throw new Error(fieldErrors || 'Registration failed due to invalid data.');
    }
    const errorMsg = data?.message || data?.error || 'Registration failed. Please check your details.';
    throw new Error(errorMsg);
  }

  return data as AuthResponseDTO;
}
