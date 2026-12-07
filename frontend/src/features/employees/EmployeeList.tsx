import { useState } from 'react';
import { PaginationControls } from '../../components/PaginationControls';
import { useCursorPage } from '../../components/useCursorPage';
import { listEmployees, type Employee } from './employees.api';
import { EmployeeForm } from './EmployeeForm';
import { InitialPasswordForm } from './InitialPasswordForm';
import './employees.css';

export function EmployeeList({ accessToken }: { accessToken: string }) {
  const page = useCursorPage(
    listEmployees,
    accessToken,
    'Could not load employees.',
  );
  const employees = page.items;
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [passwordEmployee, setPasswordEmployee] = useState<Employee | null>(
    null,
  );
  const [notice, setNotice] = useState('');

  return (
    <section aria-labelledby="employees-title">
      <h1 className="workspace-heading" id="employees-title">
        Employees
      </h1>

      <div className="employees-layout">
        {passwordEmployee ? (
          <InitialPasswordForm
            key={passwordEmployee.id}
            accessToken={accessToken}
            employee={passwordEmployee}
            onCancel={() => setPasswordEmployee(null)}
            onSaved={() => {
              setPasswordEmployee((current) =>
                current === passwordEmployee ? null : current,
              );
              setNotice(`Password set for ${passwordEmployee.fullName}.`);
              page.reload();
            }}
          />
        ) : (
          <EmployeeForm
            key={editingEmployee?.id ?? 'new'}
            accessToken={accessToken}
            employee={editingEmployee}
            onCancel={() => setEditingEmployee(null)}
            onSaved={() => {
              setEditingEmployee((current) =>
                current === editingEmployee ? null : current,
              );
              setNotice(
                editingEmployee ? 'Employee details saved.' : 'Employee added.',
              );
              page.reload();
            }}
          />
        )}

        <section
          className="workspace-panel employee-directory"
          aria-labelledby="directory-title"
        >
          <h2 className="employee-directory-title" id="directory-title">
            Employee directory
          </h2>
          {notice && (
            <p className="employee-message employee-success" role="status">
              {notice}
            </p>
          )}
          {page.errorMessage && (
            <div className="list-error">
              <p className="employee-message employee-error" role="alert">
                {page.errorMessage}
              </p>
              <button
                className="secondary-button"
                type="button"
                onClick={page.reload}
              >
                Try again
              </button>
            </div>
          )}
          {page.isLoading && (
            <p className="employee-message" role="status">
              Loading employees…
            </p>
          )}
          {employees?.length === 0 && (
            <p className="employee-message">
              {page.pageNumber === 1
                ? 'No employees yet.'
                : 'No employees on this page.'}
            </p>
          )}
          {employees && employees.length > 0 && (
            <div
              className="employee-table-scroll"
              role="region"
              aria-labelledby="directory-title"
              tabIndex={0}
            >
              <table className="employee-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Work email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Password</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.fullName}</td>
                      <td>{employee.email}</td>
                      <td>{employee.role === 'hr' ? 'HR' : 'Employee'}</td>
                      <td>{employee.hasPassword ? 'Set' : 'Not set'}</td>
                      <td>
                        <div className="employee-actions">
                          <button
                            className="secondary-button"
                            type="button"
                            aria-label={`Edit ${employee.fullName}`}
                            aria-pressed={editingEmployee?.id === employee.id}
                            onClick={() => {
                              setPasswordEmployee(null);
                              setEditingEmployee(employee);
                              setNotice('');
                            }}
                          >
                            Edit
                          </button>
                          {employee.role === 'employee' &&
                            !employee.hasPassword && (
                              <button
                                className="secondary-button"
                                type="button"
                                aria-label={`Set initial password for ${employee.fullName}`}
                                aria-pressed={
                                  passwordEmployee?.id === employee.id
                                }
                                onClick={() => {
                                  setEditingEmployee(null);
                                  setPasswordEmployee(employee);
                                  setNotice('');
                                }}
                              >
                                Set initial password
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PaginationControls
            label="Employee directory pages"
            pageNumber={page.pageNumber}
            hasNext={page.hasNext}
            isLoading={page.isLoading}
            onPrevious={page.previousPage}
            onNext={page.nextPage}
          />
        </section>
      </div>
    </section>
  );
}
