import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register, checkSession } from '../services/api';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { checkAuth(); }, []);

  const checkAuth = async () => {
    try {
      const data = await checkSession();
      if (data.authenticated) navigate('/spare-part');
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (isRegister) {
      if (password !== confirmPassword) { setError('Passwords do not match'); setIsLoading(false); return; }
      if (password.length < 8) { setError('Password must be at least 8 characters'); setIsLoading(false); return; }
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
      if (!passwordRegex.test(password)) { setError('Password must contain uppercase, lowercase, number, and special character'); setIsLoading(false); return; }
      try {
        await register({ username, password });
        setIsRegister(false);
        setError('Registration successful! Please login.');
        setPassword(''); setConfirmPassword('');
      } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    } else {
      try {
        await login({ username, password });
        navigate('/spare-part');
      } catch (err) { setError(err.response?.data?.error || 'Invalid credentials'); }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-[#05050a]">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 -left-40 w-[500px] h-[500px] bg-[#6366f1]/10 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-1/4 -right-40 w-[500px] h-[500px] bg-[#8b5cf6]/10 rounded-full blur-[150px]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#6366f1]/5 rounded-full blur-[200px]"></div>
        </div>
        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
      </div>

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] mb-4 shadow-lg shadow-[#6366f1]/30">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SIMS</h1>
          <p className="text-slate-500 text-sm mt-1">Inventory Management System</p>
        </div>

        <div className="relative bg-[#0c0c12]/80 backdrop-blur-xl rounded-2xl border border-[#27272a] p-8 shadow-2xl">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
          
          <div className="relative">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-white">{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
              <p className="text-slate-500 text-sm mt-1">{isRegister ? 'Enter your details to register' : 'Enter your credentials to sign in'}</p>
            </div>

            {error && (
              <div className="mb-5 p-3 bg-[#f43f5e]/10 border border-[#f43f5e]/20 rounded-lg">
                <p className="text-[#f43f5e] text-xs text-center">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Username</label>
                <input type="text" placeholder="Enter your username" value={username} onChange={e => setUsername(e.target.value)}
                  className="w-full h-11 px-4 bg-[#18181b] border border-[#27272a] rounded-lg text-white text-sm placeholder-slate-600 focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1]/50 transition-all outline-none" required />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Password</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full h-11 px-4 pr-11 bg-[#18181b] border border-[#27272a] rounded-lg text-white text-sm placeholder-slate-600 focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1]/50 transition-all outline-none" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors">
                    {showPassword ? 
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg> : 
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Confirm Password</label>
                  <input type="password" placeholder="Confirm your password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full h-11 px-4 bg-[#18181b] border border-[#27272a] rounded-lg text-white text-sm placeholder-slate-600 focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1]/50 transition-all outline-none" required />
                </div>
              )}

              {isRegister && (
                <div className="p-3 bg-[#18181b] rounded-lg border border-[#27272a]">
                  <p className="text-xs text-slate-500 mb-2">Password must contain:</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>8+ characters</span>
                    <span>Uppercase (A-Z)</span>
                    <span>Lowercase (a-z)</span>
                    <span>Number (0-9)</span>
                    <span className="col-span-2">Special char (@$!%*?&)</span>
                  </div>
                </div>
              )}

              <button type="submit" disabled={isLoading}
                className="w-full h-11 bg-gradient-to-r from-[#6366f1] to-[#7c3aed] text-white font-medium text-sm rounded-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center">
                {isLoading ? 
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> : 
                  (isRegister ? 'Create Account' : 'Sign In')}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-[#27272a]">
              <p className="text-slate-500 text-sm text-center">
                {isRegister ? 'Already have an account?' : "Don't have an account?"}
                <button onClick={() => { setIsRegister(!isRegister); setError(''); setPassword(''); setConfirmPassword(''); }} className="ml-1.5 text-[#6366f1] font-medium text-sm hover:text-[#818cf8] transition-colors">
                  {isRegister ? 'Sign In' : 'Register'}
                </button>
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-slate-600 text-xs">© 2025 SIMS • Inventory Management</p>
        </div>
      </div>
    </div>
  );
}