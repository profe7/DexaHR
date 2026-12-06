import { LoginPage } from './features/auth/LoginPage';
import { useAuthSession } from './features/auth/useAuthSession';
import { CheckInForm } from './features/attendance/CheckInForm';
import { HrWorkspace } from './features/hr/HrWorkspace';
import './App.css';

export default function App() {
  const { state, signIn, signOut, retry } = useAuthSession();

  if (state.status === 'signed-out') {
    return <LoginPage onSignIn={signIn} />;
  }

  if (state.status === 'checking') {
    return (
      <main className="workspace">
        <p role="status">Checking your session…</p>
      </main>
    );
  }

  if (state.status === 'unavailable') {
    return (
      <main className="workspace">
        <p role="alert">Could not check your session. Please try again.</p>
        <div className="session-actions">
          <button className="secondary-button" type="button" onClick={retry}>
            Try again
          </button>
          <button className="secondary-button" type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const { session } = state;
  const isHr = session.user.role === 'hr';

  return (
    <>
      <header className="workspace-header">
        <div className="workspace-header-content">
          <span className="workspace-brand">DexaHR</span>
          <div className="workspace-account">
            <span>
              {isHr ? 'HR' : 'Employee'} #{session.user.id}
            </span>
            <button
              className="secondary-button"
              type="button"
              onClick={signOut}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        {isHr ? (
          <HrWorkspace accessToken={session.accessToken} />
        ) : (
          <CheckInForm accessToken={session.accessToken} />
        )}
      </main>
    </>
  );
}
