import { useState, type FormEvent } from 'react';
import { setInitialPassword, type Employee } from './employees.api';

type InitialPasswordFormProps = {
  accessToken: string;
  employee: Employee;
  onSaved: () => void;
  onCancel: () => void;
};

export function InitialPasswordForm({
  accessToken,
  employee,
  onSaved,
  onCancel,
}: InitialPasswordFormProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get('password') ?? '');

    setErrorMessage('');
    if (password !== data.get('confirmation')) {
      setErrorMessage('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await setInitialPassword(accessToken, employee.id, password);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not set the initial password.',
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
      aria-labelledby="initial-password-title"
      onSubmit={handleSubmit}
    >
      <h2 id="initial-password-title">Set initial password</h2>
      <p className="password-form-hint">
        {employee.fullName}. Use at least 15 characters.
      </p>

      <label>
        Initial password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={15}
          maxLength={128}
          required
          disabled={isSubmitting}
        />
      </label>

      <label>
        Confirm password
        <input
          name="confirmation"
          type="password"
          autoComplete="new-password"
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
        {isSubmitting ? 'Saving…' : 'Set password'}
      </button>
      <button
        className="secondary-button"
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        Cancel
      </button>
    </form>
  );
}
