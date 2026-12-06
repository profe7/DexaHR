import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const fetchMock = vi.fn<typeof fetch>();
const tokenKey = 'dexahr.accessToken';
const credentials = {
  email: 'employee@example.test',
  password: 'test-only-password',
};

async function enterCredentials(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Work email'), credentials.email);
  await user.type(screen.getByLabelText('Password'), credentials.password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

describe('sign-in and session', () => {
  it('signs an employee in and clears the saved token when they sign out', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(Response.json({ accessToken: 'employee-token' }))
      .mockResolvedValueOnce(Response.json({ id: 12, role: 'employee' }));
    render(<App />);

    await enterCredentials(user);

    await screen.findByRole('heading', { name: 'WFH check-in' });
    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/auth/me',
      expect.objectContaining({
        headers: { Authorization: 'Bearer employee-token' },
      }),
    );
    expect(sessionStorage.getItem(tokenKey)).toBe('employee-token');
    expect(sessionStorage.length).toBe(1);
    expect(screen.queryByRole('group', { name: 'HR views' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    screen.getByRole('heading', { name: 'Sign in' });
    expect(sessionStorage.getItem(tokenKey)).toBeNull();
  });

  it('shows the catalog error for a rejected login without saving a token', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      Response.json({ errorCode: 'INVALID_CREDENTIALS' }, { status: 401 }),
    );
    render(<App />);

    await enterCredentials(user);

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Email or password is incorrect.',
    );
    expect(sessionStorage.getItem(tokenKey)).toBeNull();
  });

  it('restores an HR session on a fresh mount and can switch to the directory', async () => {
    sessionStorage.setItem(tokenKey, 'hr-token');
    fetchMock
      .mockResolvedValueOnce(Response.json({ id: 3, role: 'hr' }))
      .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }))
      .mockResolvedValueOnce(
        Response.json({
          items: [
            {
              id: 12,
              fullName: 'Demo Employee',
              email: 'employee@example.test',
              role: 'employee',
              hasPassword: false,
            },
          ],
          nextCursor: null,
        }),
      );
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', { name: 'Attendance records' });
    await user.click(screen.getByRole('button', { name: 'Employees' }));

    await screen.findByRole('cell', { name: 'Demo Employee' });
    expect(
      screen
        .getByRole('button', { name: 'Employees' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.queryByRole('heading', { name: 'WFH check-in' })).toBeNull();
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/auth/me',
      expect.objectContaining({
        headers: { Authorization: 'Bearer hr-token' },
      }),
    );
  });

  it('discards an expired token when restoring the session', async () => {
    sessionStorage.setItem(tokenKey, 'expired-token');
    fetchMock.mockResolvedValueOnce(
      Response.json({ errorCode: 'INVALID_ACCESS_TOKEN' }, { status: 401 }),
    );
    render(<App />);

    await screen.findByRole('heading', { name: 'Sign in' });
    expect(sessionStorage.getItem(tokenKey)).toBeNull();
  });

  it('keeps the token on a temporary outage and restores the session after retry', async () => {
    sessionStorage.setItem(tokenKey, 'employee-token');
    fetchMock
      .mockRejectedValueOnce(new TypeError('Server unavailable'))
      .mockResolvedValueOnce(Response.json({ id: 12, role: 'employee' }));
    const user = userEvent.setup();
    render(<App />);

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Could not check your session',
    );
    expect(sessionStorage.getItem(tokenKey)).toBe('employee-token');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('heading', { name: 'WFH check-in' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
