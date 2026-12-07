import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/taskService';

function Login({ onLoginSuccess }) {
  const navigate = useNavigate();

  // Switch between Login mode and Register ("Create a workspace") mode
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Validate form inputs before sending an API request
  const validateForm = () => {
    if (isRegisterMode && name.trim().length < 2) {
      return 'Name must be at least 2 characters';
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email.trim())) {
      return 'Please enter a valid email address';
    }

    if (password.length < 6) {
      return 'Password must be at least 6 characters';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      let data;
      if (isRegisterMode) {
        data = await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      } else {
        data = await loginUser({
          email: email.trim(),
          password,
        });
      }

      onLoginSuccess(data);
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message || 'Invalid email or password';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="system-banner">PulseWorks AI | development</div>

      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">PulseWorks AI</h1>

          <form onSubmit={handleSubmit} noValidate>
            {isRegisterMode && (
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-input"
                  placeholder="Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${error ? 'form-input-error' : ''}`}
                placeholder="name@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className={`form-input ${error ? 'form-input-error' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <button
              type="submit"
              className="btn-primary login-submit-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isRegisterMode
                ? 'Create Account'
                : 'Log In'}
            </button>
          </form>

          <div className="login-toggle">
            {isRegisterMode ? (
              <>
                Already have an account?
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={toggleMode}
                >
                  Log In
                </button>
              </>
            ) : (
              <>
                New here?
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={toggleMode}
                >
                  Create a workspace
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
