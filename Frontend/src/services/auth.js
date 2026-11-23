

import API from './api';

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

const normalizeEmail = (email) => email.trim().toLowerCase();

function handleAuthError(error, action) {
  if (!error.response) {
    throw new AuthError(
      'NETWORK_ERROR',
      'Cannot connect to the server. Please try again.'
    );
  }

  const status = error.response.status;
  const detail = error.response.data?.detail;

  if (status === 400 && action === 'register') {
    throw new AuthError(
      'ACCOUNT_EXISTS',
      typeof detail === 'string'
        ? detail
        : 'An account with this email already exists.'
    );
  }

  if (status === 401 && action === 'login') {
    throw new AuthError(
      'INVALID_CREDENTIALS',
      'Invalid email or password.'
    );
  }

  if (status === 422) {
    throw new AuthError(
      'VALIDATION_ERROR',
      'Please check your information and try again.'
    );
  }

  throw new AuthError(
    'SERVER_ERROR',
    typeof detail === 'string'
      ? detail
      : 'Something went wrong. Please try again.'
  );
}

function startSession(user, token) {
  sessionStorage.setItem('access_token', token);

  localStorage.setItem('userName', user.full_name);
  localStorage.setItem('userEmail', user.email);

  // Compatibility with existing frontend pages.
  localStorage.setItem('isLoggedIn', 'true');
}

export async function logIn({ email, password }) {
  try {
    // Authenticate using FastAPI.
    const response = await API.post('/auth/login', {
      email: normalizeEmail(email),
      password,
    });

    const token = response.data.access_token;

    if (!token) {
      throw new AuthError(
        'TOKEN_MISSING',
        'The server did not return an access token.'
      );
    }

    // Save the token before requesting the profile.
    sessionStorage.setItem('access_token', token);

    // Fetch the authenticated user's profile.
    const profileResponse = await API.get('/auth/profile');
    const user = profileResponse.data;

    startSession(user, token);

    return user;
  } catch (error) {
    sessionStorage.removeItem('access_token');
    localStorage.removeItem('isLoggedIn');

    if (error instanceof AuthError) {
      throw error;
    }

    handleAuthError(error, 'login');
  }
}

export async function signUp({
  fullName,
  email,
  major,
  graduationYear,
  password,
}) {
  const normalizedEmail = normalizeEmail(email);

  try {
    // Create the account in PostgreSQL via FastAPI.
    await API.post('/auth/register', {
      full_name: fullName.trim(),
      email: normalizedEmail,
      password,
      major: major.trim() || null,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    handleAuthError(error, 'register');
  }

  // The current backend does not support graduationYear.
  // Keep the field in the form, but do not save it locally
  // or claim it was stored in the database.
  void graduationYear;

  // Automatically log in after successful registration.
  return logIn({
    email: normalizedEmail,
    password,
  });
}

export function logOut() {
  sessionStorage.removeItem('access_token');
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
}

export function isAuthenticated() {
  return Boolean(sessionStorage.getItem('access_token'));
}
