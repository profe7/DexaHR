import { useEffect, useState } from 'react';
import { ApiError } from '../../api/api-errors';
import { loadSession, type Session } from './auth.api';

const TOKEN_KEY = 'dexahr.accessToken';

type AuthState =
  | { status: 'signed-out' }
  | { status: 'checking'; accessToken: string }
  | { status: 'unavailable'; accessToken: string }
  | { status: 'signed-in'; session: Session };

function initialState(): AuthState {
  try {
    const accessToken = window.sessionStorage.getItem(TOKEN_KEY);
    return accessToken
      ? { status: 'checking', accessToken }
      : { status: 'signed-out' };
  } catch {
    return { status: 'signed-out' };
  }
}

function storeToken(accessToken: string | null) {
  try {
    if (accessToken) {
      window.sessionStorage.setItem(TOKEN_KEY, accessToken);
    } else {
      window.sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Sign-in can still work in memory if the browser blocks storage.
  }
}

export function useAuthSession() {
  const [state, setState] = useState<AuthState>(initialState);

  useEffect(() => {
    if (state.status !== 'checking') return;

    const controller = new AbortController();
    const { accessToken } = state;

    loadSession(accessToken, controller.signal)
      .then((session) => {
        if (!controller.signal.aborted) {
          setState({ status: 'signed-in', session });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        if (error instanceof ApiError && error.status === 401) {
          storeToken(null);
          setState({ status: 'signed-out' });
        } else {
          setState({ status: 'unavailable', accessToken });
        }
      });

    return () => controller.abort();
  }, [state]);

  function signIn(session: Session) {
    storeToken(session.accessToken);
    setState({ status: 'signed-in', session });
  }

  function signOut() {
    storeToken(null);
    setState({ status: 'signed-out' });
  }

  function retry() {
    if (state.status === 'unavailable') {
      setState({ status: 'checking', accessToken: state.accessToken });
    }
  }

  return { state, signIn, signOut, retry };
}
