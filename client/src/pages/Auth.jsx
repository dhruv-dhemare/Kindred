import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context';
import Field from '../components/Field';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setBusy(true); setError(''); try { isRegister ? await register(form) : await login(form.email, form.password); navigate(location.state?.from || '/'); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <div className="auth-page"><div className="auth-panel"><div className="brand"><span className="brand-mark">k</span><span>kindred</span></div><div className="auth-copy"><p className="eyebrow">A better way to choose</p><h1>{isRegister ? 'Find places worth returning to.' : 'Welcome back.'}</h1><p>{isRegister ? 'Share your experience with the places that make your days better.' : 'Sign in to keep exploring places people care about.'}</p></div><form onSubmit={submit}>{isRegister && <Field label="Full name" name="name" value={form.name} onChange={update} required minLength="20" maxLength="60" />}{isRegister && <Field label="Address" name="address" value={form.address} onChange={update} required maxLength="400" /> }<Field label="Email" type="email" name="email" value={form.email} onChange={update} required /><Field label="Password" type="password" name="password" value={form.password} onChange={update} required minLength="8" maxLength="16" />{error && <div className="alert">{error}</div>}<button className="button primary full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button></form><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New here?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p></div><div className="auth-aside"><div className="quote">“The useful kind of recommendation is the one that feels like a note from a friend.”</div><div className="quote-meta">Kindred, for your neighbourhood</div></div></div>;
}
