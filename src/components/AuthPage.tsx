import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../features/catalog';

type Field = 'email' | 'password' | 'confirm';
type Errors = Partial<Record<Field, string>>;

export function AuthPage({ signup }: { signup: boolean }) {
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const fields = [
    { name: 'email', title: 'Email address', type: 'email', autocomplete: 'email' },
    { name: 'password', title: 'Password', type: 'password', autocomplete: signup ? 'new-password' : 'current-password' },
    ...(signup ? [{ name: 'confirm', title: 'Repeat Password', type: 'password', autocomplete: 'new-password' }] : []),
  ] as const;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next: Errors = {};
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');
    if (!email) next.email = "Can't be empty";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Invalid email';
    if (!password) next.password = "Can't be empty";
    if (signup) {
      const confirm = String(data.get('confirm') ?? '');
      if (!confirm) next.confirm = "Can't be empty";
      else if (confirm !== password) next.confirm = 'Passwords differ';
    }
    setErrors(next);
    setMessage('');
    const first = Object.keys(next)[0];
    if (first) (form.elements.namedItem(first) as HTMLInputElement | null)?.focus();
    else {
      form.reset();
      setMessage('This is a design demo. No account was created or authenticated.');
    }
  };
  return (
    <main className="auth-layout flex flex-col items-center" id="main-content" tabIndex={-1}>
      <Link to="/" aria-label="Return to home" className="auth-logo"><img src={asset('assets/logo.svg')} alt="" width="32" height="26" /></Link>
      <div className={`auth-card bg-panel ${signup ? 'signup-card' : ''}`} >
        <h1 className="section-title">{signup ? 'Sign Up' : 'Login'}</h1>
        <form noValidate onSubmit={submit} className="auth-form">
          <div className="auth-fields flex flex-col">
            {fields.map((field) => {
              const name = field.name as Field;
              return <div key={name} className={`auth-field ${errors[name] ? 'invalid' : ''}`}>
                <label className="sr-only" htmlFor={`auth-${name}`}>{field.title}</label>
                <input id={`auth-${name}`} name={name} type={field.type} required placeholder={field.title} autoComplete={field.autocomplete} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} onChange={() => { if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined })); }} />
                {errors[name] && <span className="field-error" id={`${name}-error`}>{errors[name]}</span>}
              </div>;
            })}
          </div>
          <button type="submit" className="primary-button w-full">{signup ? 'Create an account' : 'Login to your account'}</button>
        </form>
        <p className="auth-prompt">{signup ? 'Already have an account?' : 'Don’t have an account?'} <Link to={signup ? '/login' : '/sign-up'}>{signup ? 'Login' : 'Sign Up'}</Link></p>
        {message && <p role="status" className="mt-4 text-sm text-white/80">{message} <Link to="/" className="underline">Return to catalog</Link>.</p>}
      </div>
      <p className="auth-demo-note">Frontend demo only — use sample credentials, not real passwords.</p>
    </main>
  );
}
