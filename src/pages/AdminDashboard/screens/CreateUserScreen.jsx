import { useState } from 'react';
import { Eye, EyeOff, User, Package, ShieldCheck, UserPlus, Lock } from 'lucide-react';
import { authApi } from '../../../services/api';
import '../AdminDashboard.css';
import './screens.css';

export default function CreateUserScreen({ token }) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    phone: '', idNumber: '', role: 'customer',
    password: '', confirm: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setFeedback({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const result = await authApi.adminRegister({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phoneNumber: form.phone || undefined,
        idNumber: form.idNumber || undefined,
        role: form.role,
        token,
      });
      if (result.success) {
        setFeedback({ type: 'ok', msg: `Account created for ${form.firstName} ${form.lastName}.` });
        setForm({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'customer', password: '', confirm: '' });
      } else {
        setFeedback({ type: 'error', msg: result.errors?.[0] || 'Registration failed.' });
      }
    } catch {
      setFeedback({ type: 'error', msg: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="ad-page-header">
        <div className="ad-page-header-left">
          <h1>Create User</h1>
          <p>Onboard new sellers or customers into the Kuluu ecosystem.</p>
        </div>
      </div>

      <div className="ad-card cu-form-card">
        {feedback && (
          <div className={`ad-feedback ad-feedback--${feedback.type} cu-feedback`}>
            {feedback.msg}
          </div>
        )}
        <form className="cu-form-grid" onSubmit={handleSubmit}>
          <div className="ad-field">
            <label className="ad-label">First Name</label>
            <input className="ad-input" type="text" placeholder="e.g. Sebastian" value={form.firstName} onChange={set('firstName')} required />
          </div>
          <div className="ad-field">
            <label className="ad-label">Last Name</label>
            <input className="ad-input" type="text" placeholder="e.g. Vael" value={form.lastName} onChange={set('lastName')} required />
          </div>
          <div className="ad-field ad-field--full">
            <label className="ad-label">Email Address</label>
            <input className="ad-input" type="email" placeholder="sebastian@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="ad-field">
            <label className="ad-label">Phone Number <span className="cu-optional">(Optional)</span></label>
            <input className="ad-input" type="tel" placeholder="254700000000" value={form.phone} onChange={set('phone')} />
          </div>
          <div className="ad-field">
            <label className="ad-label">ID Number <span className="cu-optional">(Optional)</span></label>
            <input className="ad-input" type="text" placeholder="e.g. 12345678" value={form.idNumber} onChange={set('idNumber')} />
          </div>
          <div className="ad-field ad-field--full">
            <label className="ad-label">User Role</label>
            <div className="cu-role-group">
              <label className={`cu-role-card ${form.role === 'customer' ? 'cu-role-card--selected' : ''}`}>
                <input type="radio" name="role" value="customer" checked={form.role === 'customer'} onChange={set('role')} />
                <User size={22} />
                <div>
                  <p>Customer</p>
                  <span>Standard shopping access</span>
                </div>
              </label>
              <label className={`cu-role-card ${form.role === 'owner' ? 'cu-role-card--selected' : ''}`}>
                <input type="radio" name="role" value="owner" checked={form.role === 'owner'} onChange={set('role')} />
                <Package size={22} />
                <div>
                  <p>Seller</p>
                  <span>Inventory &amp; sales management</span>
                </div>
              </label>
            </div>
          </div>
          <div className="ad-field">
            <label className="ad-label">Password</label>
            <div className="cu-pw-wrap">
              <input className="ad-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required />
              <button type="button" className="cu-eye-btn" onClick={() => setShowPwd(v => !v)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="ad-field">
            <label className="ad-label">Confirm Password</label>
            <div className="cu-pw-wrap">
              <input className="ad-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={form.confirm} onChange={set('confirm')} required />
            </div>
          </div>
          <div className="cu-form-foot ad-field--full">
            <p className="cu-form-hint">All fields are required for professional verification.</p>
            <div className="cu-form-actions">
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                onClick={() => setForm({ firstName: '', lastName: '', email: '', phone: '', idNumber: '', role: 'customer', password: '', confirm: '' })}
              >
                Cancel
              </button>
              <button type="submit" className="ad-btn ad-btn--primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="cu-info-cards">
        <div className="cu-info-card">
          <ShieldCheck size={28} className="cu-info-icon" />
          <h4>Identity Verification</h4>
          <p>Identity numbers are checked against our security registry to ensure marketplace integrity.</p>
        </div>
        <div className="cu-info-card">
          <UserPlus size={28} className="cu-info-icon" />
          <h4>Welcome Kit</h4>
          <p>New sellers receive an automated digital onboarding package containing branding guidelines.</p>
        </div>
        <div className="cu-info-card">
          <Lock size={28} className="cu-info-icon" />
          <h4>Data Privacy</h4>
          <p>All user credentials are encrypted via AES-256 and stored in compliant regional vaults.</p>
        </div>
      </div>
    </div>
  );
}
