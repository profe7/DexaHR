import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmployeeList } from './EmployeeList';
import type { Employee } from './employees.api';

const fetchMock = vi.fn<typeof fetch>();
const employee: Employee = {
  id: 12,
  fullName: 'Demo Employee',
  email: 'employee@example.test',
  role: 'employee',
  hasPassword: false,
};
const hr: Employee = {
  ...employee,
  id: 3,
  fullName: 'Demo HR',
  email: 'hr@example.test',
  role: 'hr',
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

describe('HR employee directory', () => {
  it('adds an employee and reloads the table after the save', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }))
      .mockResolvedValueOnce(Response.json(employee, { status: 201 }))
      .mockResolvedValueOnce(
        Response.json({ items: [employee], nextCursor: null }),
      );
    render(<EmployeeList accessToken="hr-token" />);
    await screen.findByText('No employees yet.');

    await user.type(screen.getByLabelText('Full name'), '  Demo Employee  ');
    await user.type(screen.getByLabelText('Work email'), employee.email);
    await user.click(screen.getByRole('button', { name: 'Add employee' }));

    await screen.findByRole('cell', { name: employee.fullName });
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/employees', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer hr-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: employee.fullName,
        email: employee.email,
      }),
    });
    expect(screen.getByLabelText<HTMLInputElement>('Full name').value).toBe('');
  });

  it('retries a failed page request using the same employee cursor', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: [hr], nextCursor: String(hr.id) }),
      )
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(
        Response.json({ items: [employee], nextCursor: null }),
      );
    render(<EmployeeList accessToken="hr-token" />);

    await screen.findByRole('cell', { name: hr.fullName });
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Could not load employees.',
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    await screen.findByRole('cell', { name: employee.fullName });
    expect(fetchMock.mock.calls.slice(1).map(([url]) => url)).toEqual([
      '/api/employees/page?after=3',
      '/api/employees/page?after=3',
    ]);
  });

  it('shows a duplicate-email error and retains the entered details', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: [employee], nextCursor: null }),
      )
      .mockResolvedValueOnce(
        Response.json({ errorCode: 'EMPLOYEE_EMAIL_TAKEN' }, { status: 409 }),
      );
    render(<EmployeeList accessToken="hr-token" />);
    await screen.findByRole('cell', { name: employee.email });

    await user.type(screen.getByLabelText('Full name'), 'Another employee');
    const email = screen.getByLabelText<HTMLInputElement>('Work email');
    await user.type(email, employee.email);
    await user.click(screen.getByRole('button', { name: 'Add employee' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'An employee with this email already exists.',
    );
    expect(email.value).toBe(employee.email);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('prefills an edit and returns to the empty add form on cancel', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      Response.json({ items: [employee], nextCursor: null }),
    );
    render(<EmployeeList accessToken="hr-token" />);

    await user.click(
      await screen.findByRole('button', { name: 'Edit Demo Employee' }),
    );
    const name = screen.getByLabelText<HTMLInputElement>('Full name');
    expect(name.value).toBe(employee.fullName);
    expect(screen.getByLabelText<HTMLInputElement>('Work email').value).toBe(
      employee.email,
    );
    await user.clear(name);
    await user.type(name, 'Unsaved name');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    screen.getByRole('heading', { name: 'Add employee' });
    expect(screen.getByLabelText<HTMLInputElement>('Full name').value).toBe('');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('saves changes to the selected employee and reloads that row', async () => {
    const user = userEvent.setup();
    const updated = { ...employee, fullName: 'Updated Employee' };
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: [employee], nextCursor: null }),
      )
      .mockResolvedValueOnce(Response.json(updated))
      .mockResolvedValueOnce(
        Response.json({ items: [updated], nextCursor: null }),
      );
    render(<EmployeeList accessToken="hr-token" />);

    await user.click(
      await screen.findByRole('button', { name: 'Edit Demo Employee' }),
    );
    const name = screen.getByLabelText('Full name');
    await user.clear(name);
    await user.type(name, updated.fullName);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await screen.findByRole('cell', { name: updated.fullName });
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/employees/12', {
      method: 'PUT',
      headers: {
        Authorization: 'Bearer hr-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: updated.fullName,
        email: updated.email,
      }),
    });
  });

  it('validates confirmation and offers initial password setup only for eligible employees', async () => {
    const user = userEvent.setup();
    const ready = {
      ...employee,
      id: 13,
      fullName: 'Ready Employee',
      hasPassword: true,
    };
    const password = 'test-initial-password';
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: [employee, hr, ready], nextCursor: null }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        Response.json({
          items: [{ ...employee, hasPassword: true }, hr, ready],
          nextCursor: null,
        }),
      );
    render(<EmployeeList accessToken="hr-token" />);

    await user.click(
      await screen.findByRole('button', {
        name: 'Set initial password for Demo Employee',
      }),
    );
    expect(
      screen.queryByRole('button', {
        name: 'Set initial password for Demo HR',
      }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: 'Set initial password for Ready Employee',
      }),
    ).toBeNull();
    await user.type(screen.getByLabelText('Initial password'), password);
    const confirmation = screen.getByLabelText('Confirm password');
    await user.type(confirmation, 'different password');
    await user.click(screen.getByRole('button', { name: 'Set password' }));
    expect(screen.getByRole('alert').textContent).toBe(
      'The passwords do not match.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.clear(confirmation);
    await user.type(confirmation, password);
    await user.click(screen.getByRole('button', { name: 'Set password' }));

    await screen.findByText('Password set for Demo Employee.');
    const row = await screen.findByRole('row', { name: /Demo Employee/ });
    within(row).getByRole('cell', { name: 'Set' });
    expect(
      within(row).queryByRole('button', { name: /Set initial password/ }),
    ).toBeNull();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/employees/12/initial-password',
      {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer hr-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      },
    );
  });
});
