// src/pages/RegisterPage.tsx
import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';

export function RegisterPage(): JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setFieldError(null);

    if (password.length < 8) {
      setFieldError('Password must be at least 8 characters');
      return;
    }

    try {
      await register(email, password);
      navigate('/tasks');
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setFieldError(axiosErr.response?.data?.message ?? 'Registration failed');
      } else {
        setFieldError('Registration failed. Please try again.');
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>OpKit</h1>
        <h2 style={styles.subtitle}>Create Account</h2>

        {fieldError && <p style={styles.error}>{fieldError}</p>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              style={styles.input}
              placeholder="you@example.com"
            />
          </label>

          <label style={styles.label}>
            Password (min 8 characters)
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              style={styles.input}
              placeholder="••••••••"
            />
          </label>

          <button type="submit" disabled={isLoading} style={styles.button}>
            {isLoading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p style={styles.switchText}>
          Have an account?{' '}
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' },
  card: { backgroundColor: '#fff', padding: '2.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#111' },
  subtitle: { margin: '0.25rem 0 1.5rem', fontSize: '1rem', color: '#555', fontWeight: 400 },
  error: { color: '#c0392b', backgroundColor: '#fdf0ee', border: '1px solid #f5c6c0', borderRadius: '4px', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.875rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  label: { display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.875rem', fontWeight: 500 },
  input: { padding: '0.625rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9375rem', outline: 'none', fontFamily: 'inherit' },
  button: { marginTop: '0.5rem', padding: '0.75rem', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer' },
  switchText: { marginTop: '1.25rem', textAlign: 'center', fontSize: '0.875rem', color: '#555' },
  link: { color: '#2563eb', textDecoration: 'none', fontWeight: 500 },
};
