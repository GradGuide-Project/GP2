const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, options);
  } catch {
    throw new AuthError(
      'SERVER_ERROR',
      'Cannot reach the server. Please try again.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;
    const message = typeof detail === 'string'
      ? detail
      : 'Something went wrong. Please try again.';

    let code = 'API_ERROR';

    if (response.status === 400 && message.toLowerCase().includes('email')) {
      code = 'ACCOUNT_EXISTS';
    }

    if (response.status === 401) {
      code = 'INVALID_CREDENTIALS';
    }

    throw new AuthError(code, message);
  }

  return data;
}

function startSession(user, token) {
  localStorage.setItem('accessToken', token);
  localStorage.setItem('userId', String(user.user_id));
  localStorage.setItem('userName', user.full_name);
  localStorage.setItem('userEmail', user.email);
  localStorage.setItem('isLoggedIn', 'true');
}

async function getUserProfile(token) {
  return apiRequest('/auth/profile', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function signUp({
  fullName,
  email,
  major,
  graduationYear,
  password,
}) {
  const normalizedEmail = email.trim().toLowerCase();

  await apiRequest('/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      full_name: fullName.trim(),
      email: normalizedEmail,
      password,
      major: major?.trim() || null,
    }),
  });

  // Registration does not return a token, so log in after registering.
  return logIn({
    email: normalizedEmail,
    password,
  });
}

export async function logIn({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const tokenData = await apiRequest('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: normalizedEmail,
      password,
    }),
  });

  const user = await getUserProfile(tokenData.access_token);

  startSession(user, tokenData.access_token);

  return user;
}
