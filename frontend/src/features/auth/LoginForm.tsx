import { useState, type FormEvent } from 'react';
import { signIn, type Session } from './auth.api';
import styles from './login.module.css';

type LoginFormProps = {
  onSignIn: (session: Session) => void;
};

export function LoginForm({ onSignIn }: LoginFormProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const session = await signIn({
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      });
      onSignIn(session);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Sign-in failed.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Work email
        <input name="email" type="email" autoComplete="username" required />
      </label>

      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>

      {errorMessage && (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
