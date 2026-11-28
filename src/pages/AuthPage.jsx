import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Field } from '../components/shared'

export function AuthPage({ type, onSignIn }) {
  const navigate = useNavigate()
  const isRegister = type === 'register'
  const [role, setRole] = useState('Patient')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const submit = event => {
    event.preventDefault()
    onSignIn({ name: form.name, email: form.email, role })
    navigate(role === 'Patient' ? '/account' : '/admin')
  }
  return <div className="auth-page"><Link to="/" className="brand auth-brand"><span className="brand-mark">n</span><span>nourish<span className="brand-dot">.</span><small>CLINIC & WELLNESS</small></span></Link><div className="auth-card"><span className="eyebrow">A WARM WELCOME</span><h1>{isRegister ? 'Let’s get to know you.' : 'Good to see you again.'}</h1><p>{isRegister ? 'Create your demo account to keep your care in one place.' : 'Sign in to pick up right where you left off.'}</p><form onSubmit={submit}><div className="field"><label>Continue as</label><select value={role} onChange={e => setRole(e.target.value)}>{['Patient', 'Doctor', 'Receptionist', 'Store Manager', 'Admin'].map(item => <option key={item}>{item}</option>)}</select></div>{isRegister && <Field label="Your name" required value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="e.g. Maya Ahmed" />}<Field label="Email address" type="email" required value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="you@example.com" /><Field label="Password" type="password" required value={form.password} onChange={v => setForm({ ...form, password: v })} placeholder="At least 8 characters" /><button className="text-link forgot-link" type="button" onClick={() => alert('Password reset is simulated for this demo.')}>Forgot password?</button><Button className="full-button">{isRegister ? 'Create account' : 'Sign in'} <span>↗</span></Button></form><div className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Nourish?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></div><div className="demo-hint">Demo access · Choose a role above. No real account is created.</div></div><Link to="/" className="auth-back">← Back to Nourish</Link></div>
}
