

const USERS_KEY = 'gg_users';

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

const normalizeEmail = (email) => email.trim().toLowerCase();

function startSession(user) {
  localStorage.setItem('userName', user.fullName);
  localStorage.setItem('userEmail', user.email);
}

export async function signUp({ fullName, email, major, graduationYear, password }) {
  const users = readUsers();
  const key = normalizeEmail(email);

  if (users.some((u) => u.email === key)) {
    throw new AuthError('ACCOUNT_EXISTS', 'An account with this email already exists.');
  }

  const user = {
    fullName: fullName.trim(),
    email: key,
    major,
    graduationYear,
    passwordHash: await hashPassword(password),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  startSession(user);
  return user;
}

export async function logIn({ email, password }) {
  const user = readUsers().find((u) => u.email === normalizeEmail(email));

  if (!user) {
    throw new AuthError('NO_ACCOUNT', 'No account found with this email.');
  }
  if (user.passwordHash !== (await hashPassword(password))) {
    throw new AuthError('WRONG_PASSWORD', 'Incorrect password. Please try again.');
  }

  startSession(user);
  return user;
}