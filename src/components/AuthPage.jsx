import { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Check,
  X,
  Loader2,
  Shield,
  Users,
  Wallet,
  Receipt
} from 'lucide-react';
import {
  registerUser,
  loginUser,
  validateEmail,
  validatePassword
} from '../services/authService';

const AuthPage = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Validation states
  const [emailValid, setEmailValid] = useState(null);
  const [passwordValidation, setPasswordValidation] = useState(null);

  // Clear errors when switching modes
  useEffect(() => {
    setError('');
    setSuccess('');
  }, [isLogin]);

  // Validate email on change
  useEffect(() => {
    if (email) {
      setEmailValid(validateEmail(email));
    } else {
      setEmailValid(null);
    }
  }, [email]);

  // Validate password on change
  useEffect(() => {
    if (password && !isLogin) {
      setPasswordValidation(validatePassword(password));
    } else {
      setPasswordValidation(null);
    }
  }, [password, isLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isLogin) {
        // Login
        if (!email || !password) {
          throw new Error('Please fill in all fields');
        }

        const result = await loginUser({ email, password });
        setSuccess('Login successful! Redirecting...');

        setTimeout(() => {
          onAuthSuccess(result.user);
        }, 1000);

      } else {
        // Sign up
        if (!name || !email || !password || !confirmPassword) {
          throw new Error('Please fill in all fields');
        }

        if (!validateEmail(email)) {
          throw new Error('Please enter a valid email address');
        }

        const pwValidation = validatePassword(password);
        if (!pwValidation.valid) {
          throw new Error('Password does not meet requirements');
        }

        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }

        const result = await registerUser({ name, email, password });
        setSuccess('Account created successfully! Welcome to Split-iT!');

        setTimeout(() => {
          onAuthSuccess(result.user);
        }, 1500);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Receipt, title: 'Smart Expense Tracking', desc: 'OCR & AI-powered receipt scanning' },
    { icon: Users, title: 'Group Management', desc: 'Split expenses with friends & family' },
    { icon: Shield, title: 'Trust Score System', desc: 'Build reputation through timely payments' },
    { icon: Wallet, title: 'Crypto Settlements', desc: 'Settle debts with MetaMask integration' },
  ];

  return (
    <div className="auth-page">
      {/* Left Panel - Features */}
      <div className="auth-left">
        <div className="auth-brand">
          <div className="brand-icon">
            <Sparkles size={32} />
          </div>
          <h1>Split<span className="text-gradient">-iT</span></h1>
          <p>Decentralized expense splitting for the modern world</p>
        </div>

        <div className="features-list">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="feature-item animate-fade-in"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="feature-icon">
                <feature.icon size={20} />
              </div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="auth-footer-text">
          <p>Trusted by <strong>10,000+</strong> users worldwide</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="auth-right">
        <div className="auth-card">
          {/* Toggle Tabs */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${isLogin ? 'active' : ''}`}
              onClick={() => setIsLogin(true)}
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${!isLogin ? 'active' : ''}`}
              onClick={() => setIsLogin(false)}
            >
              Sign Up
            </button>
            <div
              className="tab-indicator"
              style={{ transform: `translateX(${isLogin ? '0' : '100%'})` }}
            />
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="auth-form">
            <h2>{isLogin ? 'Welcome back!' : 'Create your account'}</h2>
            <p className="auth-subtitle">
              {isLogin
                ? 'Enter your credentials to access your account'
                : 'Start managing expenses with your friends'}
            </p>

            {/* Error Message */}
            {error && (
              <div className="auth-message error animate-shake">
                <X size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="auth-message success">
                <Check size={16} />
                <span>{success}</span>
              </div>
            )}

            {/* Name Field (Sign Up only) */}
            {!isLogin && (
              <div className="form-group animate-fade-in">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  className="auth-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {emailValid !== null && (
                  <div className={`validation-icon ${emailValid ? 'valid' : 'invalid'}`}>
                    {emailValid ? <Check size={16} /> : <X size={16} />}
                  </div>
                )}
              </div>
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {!isLogin && passwordValidation && (
                <div className="password-strength animate-fade-in">
                  <div className="strength-bar">
                    <div
                      className={`strength-fill ${passwordValidation.strength}`}
                      style={{
                        width: passwordValidation.strength === 'strong' ? '100%'
                          : passwordValidation.strength === 'medium' ? '60%' : '30%'
                      }}
                    />
                  </div>
                  <div className="strength-requirements">
                    {['At least 8 characters', 'One uppercase letter', 'One lowercase letter', 'One number'].map(req => {
                      const met = !passwordValidation.issues.includes(req);
                      return (
                        <span key={req} className={met ? 'met' : ''}>
                          {met ? <Check size={12} /> : <X size={12} />}
                          {req}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Field (Sign Up only) */}
            {!isLogin && (
              <div className="form-group animate-fade-in">
                <label>Confirm Password</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="auth-input"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required={!isLogin}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {confirmPassword && (
                    <div className={`validation-icon ${password === confirmPassword ? 'valid' : 'invalid'}`}>
                      {password === confirmPassword ? <Check size={16} /> : <X size={16} />}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Remember Me & Forgot Password */}
            {isLogin && (
              <div className="auth-options">
                <label className="checkbox-wrapper">
                  <input type="checkbox" />
                  <span className="checkmark"></span>
                  Remember me
                </label>
                <a href="#" className="forgot-link">Forgot password?</a>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="auth-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="spinner" />
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="auth-divider">
              <span>or continue with</span>
            </div>

            {/* Social Login */}
            <div className="social-buttons">
              <button type="button" className="social-btn google">
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </button>
              <button type="button" className="social-btn metamask">
                <svg width="18" height="18" viewBox="0 0 318.6 318.6">
                  <polygon fill="#E2761B" points="274.1,35.5 174.6,109.4 193,65.8" />
                  <polygon fill="#E4761B" points="44.4,35.5 143.1,110.1 125.6,65.8" />
                  <polygon fill="#D7C1B3" points="238.3,206.8 211.8,247.4 268.5,263 285.8,207.7" />
                  <polygon fill="#D7C1B3" points="32.8,207.7 50,263 106.8,247.4 80.3,206.8" />
                </svg>
                MetaMask
              </button>
            </div>

            {/* Toggle Link */}
            <p className="auth-toggle-text">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                className="toggle-link"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </form>
        </div>
      </div>

      <style>{`
        .auth-page {
          display: flex;
          min-height: 100vh;
          background: var(--color-bg-primary);
        }

        /* Left Panel */
        .auth-left {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: var(--space-12);
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
          border-right: 1px solid var(--glass-border);
          position: relative;
          overflow: hidden;
        }

        .auth-left::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 50%);
          animation: pulse 15s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        .auth-brand {
          position: relative;
          z-index: 1;
          margin-bottom: var(--space-12);
        }

        .brand-icon {
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-accent-gradient);
          border-radius: var(--radius-xl);
          color: white;
          margin-bottom: var(--space-4);
          box-shadow: 0 8px 32px rgba(59, 130, 246, 0.4);
        }

        .auth-brand h1 {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: var(--space-2);
        }

        .auth-brand p {
          font-size: var(--text-lg);
          color: var(--color-text-secondary);
        }

        .features-list {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: var(--space-4);
        }

        .feature-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          color: var(--color-accent-primary);
          flex-shrink: 0;
        }

        .feature-item h3 {
          font-size: var(--text-base);
          font-weight: 600;
          margin-bottom: 4px;
        }

        .feature-item p {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }

        .auth-footer-text {
          position: relative;
          z-index: 1;
          margin-top: auto;
          padding-top: var(--space-8);
          color: var(--color-text-muted);
          font-size: var(--text-sm);
        }

        /* Right Panel */
        .auth-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
        }

        .auth-card {
          width: 100%;
          max-width: 440px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-2xl);
          padding: var(--space-8);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
        }

        /* Tabs */
        .auth-tabs {
          display: flex;
          position: relative;
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-lg);
          padding: 4px;
          margin-bottom: var(--space-6);
        }

        .auth-tab {
          flex: 1;
          padding: var(--space-3);
          background: transparent;
          border: none;
          color: var(--color-text-muted);
          font-size: var(--text-sm);
          font-weight: 500;
          cursor: pointer;
          position: relative;
          z-index: 1;
          transition: color var(--transition-fast);
        }

        .auth-tab.active {
          color: white;
        }

        .tab-indicator {
          position: absolute;
          top: 4px;
          left: 4px;
          width: calc(50% - 4px);
          height: calc(100% - 8px);
          background: var(--color-accent-gradient);
          border-radius: var(--radius-md);
          transition: transform var(--transition-base);
        }

        /* Form */
        .auth-form h2 {
          font-size: var(--text-2xl);
          font-weight: 700;
          margin-bottom: var(--space-2);
        }

        .auth-subtitle {
          color: var(--color-text-muted);
          font-size: var(--text-sm);
          margin-bottom: var(--space-6);
        }

        .form-group {
          margin-bottom: var(--space-5);
        }

        .form-group label {
          display: block;
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-2);
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--color-text-muted);
          pointer-events: none;
        }

        .auth-input {
          width: 100%;
          padding: var(--space-3) var(--space-4);
          padding-left: 44px;
          padding-right: 44px;
          font-size: var(--text-base);
          color: var(--color-text-primary);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          transition: all var(--transition-fast);
        }

        .auth-input:focus {
          outline: none;
          border-color: var(--color-accent-primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }

        .auth-input::placeholder {
          color: var(--color-text-muted);
        }

        .password-toggle {
          position: absolute;
          right: 44px;
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          padding: 4px;
        }

        .password-toggle:hover {
          color: var(--color-text-primary);
        }

        .validation-icon {
          position: absolute;
          right: 14px;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
        }

        .validation-icon.valid {
          color: var(--color-success);
          background: rgba(16, 185, 129, 0.15);
        }

        .validation-icon.invalid {
          color: var(--color-error);
          background: rgba(239, 68, 68, 0.15);
        }

        /* Password Strength */
        .password-strength {
          margin-top: var(--space-3);
        }

        .strength-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
          overflow: hidden;
          margin-bottom: var(--space-2);
        }

        .strength-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width var(--transition-base);
        }

        .strength-fill.weak { background: var(--color-error); }
        .strength-fill.medium { background: var(--color-warning); }
        .strength-fill.strong { background: var(--color-success); }

        .strength-requirements {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
        }

        .strength-requirements span {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: var(--color-text-muted);
          background: rgba(255, 255, 255, 0.03);
          padding: 4px 8px;
          border-radius: var(--radius-full);
        }

        .strength-requirements span.met {
          color: var(--color-success);
          background: rgba(16, 185, 129, 0.1);
        }

        /* Auth Options */
        .auth-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-5);
        }

        .checkbox-wrapper {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          cursor: pointer;
        }

        .checkbox-wrapper input {
          width: 16px;
          height: 16px;
          accent-color: var(--color-accent-primary);
        }

        .forgot-link {
          font-size: var(--text-sm);
          color: var(--color-accent-primary);
          text-decoration: none;
        }

        .forgot-link:hover {
          text-decoration: underline;
        }

        /* Submit Button */
        .auth-submit {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-4);
          font-size: var(--text-base);
          font-weight: 600;
          color: white;
          background: var(--color-accent-gradient);
          border: none;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-base);
          box-shadow: 0 4px 20px rgba(59, 130, 246, 0.4);
        }

        .auth-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(59, 130, 246, 0.5);
        }

        .auth-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Messages */
        .auth-message {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-lg);
          font-size: var(--text-sm);
          margin-bottom: var(--space-4);
        }

        .auth-message.error {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #f87171;
        }

        .auth-message.success {
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #34d399;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }

        /* Divider */
        .auth-divider {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin: var(--space-6) 0;
        }

        .auth-divider::before,
        .auth-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--glass-border);
        }

        .auth-divider span {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        /* Social Buttons */
        .social-buttons {
          display: flex;
          gap: var(--space-3);
        }

        .social-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-3);
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-primary);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .social-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(148, 163, 184, 0.3);
        }

        /* Toggle Link */
        .auth-toggle-text {
          text-align: center;
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          margin-top: var(--space-6);
        }

        .toggle-link {
          background: none;
          border: none;
          color: var(--color-accent-primary);
          font-weight: 600;
          cursor: pointer;
        }

        .toggle-link:hover {
          text-decoration: underline;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .auth-left {
            display: none;
          }

          .auth-right {
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .auth-right {
            padding: var(--space-4);
          }

          .auth-card {
            padding: var(--space-6);
          }

          .social-buttons {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
