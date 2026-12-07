import { useState, type FormEvent } from 'react';
import { createEmployee, updateEmployee, type Employee } from './employees.api';

type EmployeeFormProps = {
  accessToken: string;
  employee: Employee | null;
  onSaved: () => void;
  onCancel: () => void;
};

export function EmployeeForm({
  accessToken,
  employee,
  onSaved,
  onCancel,
}: EmployeeFormProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const fullName = String(formData.get('fullName') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();

    setErrorMessage('');
    if (!fullName) {
      setErrorMessage('Enter a full name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const values = { fullName, email };
      if (employee) {
        await updateEmployee(accessToken, employee.id, values);
      } else {
        await createEmployee(accessToken, values);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not save the employee.',
      );
      return;
    } finally {
      setIsSubmitting(false);
    }

    form.reset();
    onSaved();
  }

  return (
    <form
      className="employee-form workspace-panel"
      aria-labelledby="employee-form-title"
      onSubmit={handleSubmit}
    >
      <h2 id="employee-form-title">
        {employee ? 'Edit employee' : 'Add employee'}
      </h2>
      <label>
        Full name
        <input
          name="fullName"
          defaultValue={employee?.fullName ?? ''}
          maxLength={120}
          required
          disabled={isSubmitting}
        />
      </label>
      <label>
        Work email
        <input
          name="email"
          type="email"
          defaultValue={employee?.email ?? ''}
          maxLength={254}
          required
          disabled={isSubmitting}
        />
      </label>

      {errorMessage && (
        <p className="employee-message employee-error" role="alert">
          {errorMessage}
        </p>
      )}

      <button className="employee-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : employee ? 'Save changes' : 'Add employee'}
      </button>
      {employee && (
        <button
          className="secondary-button"
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
      )}
    </form>
  );
}
