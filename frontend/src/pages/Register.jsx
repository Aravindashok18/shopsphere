import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  }

  return (
    <div className="page narrow">
      <h1>Create an account</h1>
      <form onSubmit={handleSubmit} className="form">
        <input placeholder="Name" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => updateField('password', e.target.value)} required minLength={6} />
        <select value={form.role} onChange={(e) => updateField('role', e.target.value)}>
          <option value="customer">Customer</option>
          <option value="seller">Seller</option>
        </select>
        {error && <p className="page-status error">{error}</p>}
        <button type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}
