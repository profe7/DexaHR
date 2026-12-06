import { toApiError } from '../../api/api-errors';

export type Credentials = {
  email: string;
  password: string;
};

export type Session = {
  accessToken: string;
  user: {
    id: number;
    role: 'employee' | 'hr';
  };
};

export async function signIn(credentials: Credentials): Promise<Session> {
  const login = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!login.ok) {
    throw await toApiError(login, 'SIGN_IN_FAILED');
  }

  const { accessToken }: { accessToken: string } = await login.json();
  return loadSession(accessToken);
}

export async function loadSession(
  accessToken: string,
  signal?: AbortSignal,
): Promise<Session> {
  const profile = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (!profile.ok) {
    throw await toApiError(profile, 'PROFILE_LOAD_FAILED');
  }

  const user: Session['user'] = await profile.json();

  return { accessToken, user };
}
