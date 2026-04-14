const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const getAuthToken = () => {
  const auth = localStorage.getItem('mind-haven-auth-state');
  if (auth) {
    const { token } = JSON.parse(auth);
    return token;
  }
  return null;
};

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const result = await response.json();
  if (response.status === 401) {
    // Token 过期或未授权，清除状态并跳转
    localStorage.removeItem('mind-haven-auth-state');
    window.location.href = '/login';
  }
  return result;
};
