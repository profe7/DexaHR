import { LoginForm } from './LoginForm';
import type { Session } from './auth.api';
import styles from './login.module.css';

type LoginPageProps = {
  onSignIn: (session: Session) => void;
};

export function LoginPage({ onSignIn }: LoginPageProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="sign-in-title">
        <p className={styles.brand}>DexaHR</p>
        <h1 id="sign-in-title">Sign in</h1>
        <LoginForm onSignIn={onSignIn} />
      </section>
    </main>
  );
}
