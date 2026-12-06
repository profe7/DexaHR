import { toApiError } from '../../api/api-errors';
import { pageUrl, type Page } from '../../api/pagination';

export type Employee = {
  id: number;
  fullName: string;
  email: string;
  role: 'employee' | 'hr';
  hasPassword: boolean;
};

export async function listEmployees(
  accessToken: string,
  after: string | null,
  signal?: AbortSignal,
): Promise<Page<Employee>> {
  const response = await fetch(pageUrl('/api/employees/page', after), {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (!response.ok) {
    throw await toApiError(response, 'EMPLOYEE_LIST_FAILED');
  }

  return response.json();
}

export type EmployeeInput = {
  fullName: string;
  email: string;
};

export async function createEmployee(
  accessToken: string,
  employee: EmployeeInput,
): Promise<void> {
  const response = await fetch('/api/employees', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(employee),
  });

  if (!response.ok) {
    throw await toApiError(response, 'EMPLOYEE_CREATE_FAILED');
  }
}

export async function updateEmployee(
  accessToken: string,
  id: number,
  employee: EmployeeInput,
): Promise<void> {
  const response = await fetch(`/api/employees/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(employee),
  });

  if (!response.ok) {
    throw await toApiError(response, 'EMPLOYEE_UPDATE_FAILED');
  }
}

export async function setInitialPassword(
  accessToken: string,
  id: number,
  password: string,
): Promise<void> {
  const response = await fetch(`/api/employees/${id}/initial-password`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    throw await toApiError(response, 'EMPLOYEE_PASSWORD_SETUP_FAILED');
  }
}
