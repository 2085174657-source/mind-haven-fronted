import { apiRequest } from './api';

export interface AuthUser {
  id?: number;
  username: string;
  nickname?: string;
  avatar?: string;
  bio?: string;
}

interface AuthState {
  username: string;
  loggedIn: boolean;
  rememberMe: boolean;
  loginAt: string;
  token: string;
  user: AuthUser;
}

const AUTH_KEY = 'mind-haven-auth-state';
const SESSION_KEY = 'mind-haven-auth-session';

const getAuthState = (): AuthState | null => {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthState;
  } catch {
    return null;
  }
};

const saveAuthState = (authState: AuthState) => {
  localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
};

export const clearAuthState = () => {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(SESSION_KEY);
};

export const registerUser = async (username: string, password: string, nickname?: string) => {
  const result = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, nickname }),
  });

  return { 
    ok: result.code === 200, 
    message: result.msg 
  };
};

export const loginUser = async (username: string, password: string, rememberMe: boolean) => {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

  if (result.code !== 200) {
    return { ok: false, message: result.msg };
  }

  saveAuthState({
    username: result.data.user.username,
    loggedIn: true,
    rememberMe,
    loginAt: new Date().toISOString(),
    token: result.data.token,
    user: result.data.user
  });

  if (!rememberMe) {
    sessionStorage.setItem(SESSION_KEY, '1');
  }

  return { ok: true, message: '登录成功。' };
};

export const isLoggedIn = (): boolean => {
  const auth = getAuthState();
  if (!auth || !auth.loggedIn) return false;

  if (auth.rememberMe) return true;

  const active = sessionStorage.getItem(SESSION_KEY) === '1';
  if (!active) {
    clearAuthState();
    return false;
  }
  return true;
};

export const getCurrentUsername = (): string => {
  const auth = getAuthState();
  return auth?.username || '';
};

export const getCurrentUserNickname = (): string => {
  const auth = getAuthState();
  return auth?.user?.nickname || auth?.username || '';
};

export const getCurrentUser = (): AuthUser | null => {
  const auth = getAuthState();
  return auth?.user || null;
};
