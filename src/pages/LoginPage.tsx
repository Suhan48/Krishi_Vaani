import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const STATES = ['Karnataka', 'Maharashtra', 'Punjab', 'Uttar Pradesh', 'Tamil Nadu', 'Andhra Pradesh', 'Telangana', 'Gujarat', 'Rajasthan', 'Madhya Pradesh'];
const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Marathi', 'Telugu', 'Tamil'];

const LoginPage: React.FC = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const { setIsLoggedIn, setUser, refresh } = useApp();
  const navigate = useNavigate();

  const [reg, setReg] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirm: '',
    state: 'Karnataka',
    district: '',
    village: '',
    language: 'English',
  });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  // ── Login ──────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone.trim()) { setError('Please enter your mobile number.'); return; }
    if (!password.trim()) { setError('Please enter your password.'); return; }
    try {
      const { user: u } = await api.login(phone);
      setUser(u);
      await refresh();
      setIsLoggedIn(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Is the backend running?');
    }
  };

  const handleSendOtp = () => {
    if (!phone.trim()) { setError('Please enter your mobile number first.'); return; }
    setError('');
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) { setError('Please enter the OTP.'); return; }
    setError('');
    try {
      const { user: u } = await api.login(phone);
      setUser(u);
      await refresh();
      setIsLoggedIn(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Is the backend running?');
    }
  };

  // ── Register ───────────────────────────────────────────
  const validateReg = () => {
    const errs: Record<string, string> = {};
    if (!reg.name.trim())     errs.name     = 'Full name is required.';
    if (!reg.phone.trim())    errs.phone    = 'Mobile number is required.';
    else if (!/^\d{10}$/.test(reg.phone.replace(/\s/g, '')))
                              errs.phone    = 'Enter a valid 10-digit mobile number.';
    if (!reg.email.trim())    errs.email    = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(reg.email))
                              errs.email    = 'Enter a valid email address.';
    if (!reg.password.trim()) errs.password = 'Password is required.';
    else if (reg.password.length < 6)
                              errs.password = 'Password must be at least 6 characters.';
    if (reg.confirm !== reg.password)
                              errs.confirm  = 'Passwords do not match.';
    if (!reg.district.trim()) errs.district = 'District is required.';
    if (!reg.village.trim())  errs.village  = 'Village is required.';
    return errs;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateReg();
    if (Object.keys(errs).length > 0) { setRegErrors(errs); return; }
    setRegErrors({});
    try {
      const { user: u } = await api.register({
        name: reg.name,
        phone: reg.phone,
        email: reg.email,
        state: reg.state,
        district: reg.district,
        village: reg.village,
        language: reg.language,
      });
      setUser(u);
      await refresh();
      setIsLoggedIn(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Is the backend running?');
    }
  };

  const Field = ({ label, fieldKey, type = 'text', placeholder }: {
    label: string; fieldKey: string; type?: string; placeholder: string;
  }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={(reg as any)[fieldKey]}
        onChange={e => { setReg(r => ({ ...r, [fieldKey]: e.target.value })); setRegErrors(r => ({ ...r, [fieldKey]: '' })); }}
        placeholder={placeholder}
        className={`w-full border-2 rounded-xl px-4 py-2.5 text-sm outline-none transition
          ${regErrors[fieldKey] ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-green-500'}`}
      />
      {regErrors[fieldKey] && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <AlertCircle size={11} /> {regErrors[fieldKey]}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700 flex items-center justify-center p-4">
      {/* Dot pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 25px 25px, white 2px, transparent 0)', backgroundSize: '50px 50px' }} />

      <div className="relative w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Logo size="lg" showTagline />
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            {[
              { key: 'login', label: 'Login' },
              { key: 'register', label: 'Create Account' },
            ].map(t => (
              <button key={t.key} onClick={() => { setTab(t.key as 'login' | 'register'); setError(''); setRegErrors({}); }}
                className={`flex-1 py-4 text-sm font-bold transition
                  ${tab === t.key ? 'text-green-700 border-b-2 border-green-600' : 'text-gray-400 hover:text-gray-600'}`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* ── LOGIN ── */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle size={16} /> {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Mobile Number</label>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-green-500 transition">
                    <span className="px-3 py-3 bg-gray-50 text-gray-500 border-r border-gray-200"><Phone size={18} /></span>
                    <input type="tel" value={phone} onChange={e => { setPhone(e.target.value); setError(''); }}
                      placeholder="Enter your mobile number"
                      className="flex-1 px-3 py-3 text-sm outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-green-500 transition">
                    <span className="px-3 py-3 bg-gray-50 text-gray-500 border-r border-gray-200"><Lock size={18} /></span>
                    <input type={showPass ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
                      placeholder="Enter your password"
                      className="flex-1 px-3 py-3 text-sm outline-none" />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="px-3 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="button" className="text-xs text-green-700 hover:underline">Forgot Password?</button>
                </div>
                <button type="submit"
                  className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm">
                  Login to Dashboard <ArrowRight size={18} />
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400">or</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {!otpSent ? (
                  <button type="button" onClick={handleSendOtp}
                    className="w-full border-2 border-green-600 text-green-700 font-bold py-3 rounded-xl hover:bg-green-50 transition text-sm">
                    Login with OTP
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-green-700 bg-green-50 rounded-xl px-3 py-2 font-medium">
                      OTP sent to {phone}. Use any 6-digit code for demo.
                    </p>
                    <input type="text" value={otp} onChange={e => { setOtp(e.target.value); setError(''); }}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500 tracking-widest text-center font-bold text-xl" />
                    <button type="button" onClick={handleVerifyOtp}
                      className="w-full bg-green-700 text-white font-bold py-3 rounded-xl hover:bg-green-800 transition text-sm">
                      Verify OTP & Login
                    </button>
                  </div>
                )}
                <p className="text-center text-xs text-gray-400 pt-1">Demo: any credentials work for login</p>
              </form>
            )}

            {/* ── REGISTER ── */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3" noValidate>
                <Field label="Full Name *" fieldKey="name" placeholder="e.g. Suhan" />
                <Field label="Mobile Number * (10 digits)" fieldKey="phone" type="tel" placeholder="e.g. 6360046402" />
                <Field label="Email Address *" fieldKey="email" type="email" placeholder="e.g. suhan49@icloud.com" />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Password *</label>
                    <div className={`flex items-center border-2 rounded-xl overflow-hidden transition
                      ${regErrors.password ? 'border-red-400' : 'border-gray-200 focus-within:border-green-500'}`}>
                      <input type={showRegPass ? 'text' : 'password'} value={reg.password}
                        onChange={e => { setReg(r => ({ ...r, password: e.target.value })); setRegErrors(r => ({ ...r, password: '' })); }}
                        placeholder="Min 6 chars"
                        className="flex-1 px-3 py-2.5 text-sm outline-none min-w-0" />
                      <button type="button" onClick={() => setShowRegPass(!showRegPass)} className="px-2 text-gray-400">
                        {showRegPass ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {regErrors.password && <p className="text-red-500 text-xs mt-1">{regErrors.password}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Confirm Password *</label>
                    <input type="password" value={reg.confirm}
                      onChange={e => { setReg(r => ({ ...r, confirm: e.target.value })); setRegErrors(r => ({ ...r, confirm: '' })); }}
                      placeholder="Repeat password"
                      className={`w-full border-2 rounded-xl px-3 py-2.5 text-sm outline-none transition
                        ${regErrors.confirm ? 'border-red-400' : 'border-gray-200 focus:border-green-500'}`} />
                    {regErrors.confirm && <p className="text-red-500 text-xs mt-1">{regErrors.confirm}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
                    <select value={reg.state} onChange={e => setReg(r => ({ ...r, state: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
                      {STATES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Language</label>
                    <select value={reg.language} onChange={e => setReg(r => ({ ...r, language: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
                      {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <Field label="District *" fieldKey="district" placeholder="e.g. Chikkamagalur" />
                <Field label="Village *" fieldKey="village" placeholder="e.g. Chikkamagalur" />

                <button type="submit"
                  className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl transition text-sm mt-1 flex items-center justify-center gap-2">
                  Create Account <ArrowRight size={18} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
