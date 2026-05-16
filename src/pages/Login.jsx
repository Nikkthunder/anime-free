import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Login.css';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const { users, setUsers, setCurrentUser } = useData();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const user = users.find(u => (u.username === username || u.email === username) && u.password === password);
      if (user) {
        if (user.status === 'Banned') {
          setError('This account has been banned.');
        } else {
          setCurrentUser(user);
          user.lastActive = new Date().toISOString();
          setUsers([...users.filter(u => u.id !== user.id), user]);
          navigate('/');
        }
      } else {
        setError('Invalid username or password.');
      }
    } else {
      if (users.find(u => u.username === username)) {
        setError('Username already exists.');
        return;
      }
      if (users.find(u => u.email === email)) {
        setError('Email already exists.');
        return;
      }
      const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        joinDate: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        plan: 'Free',
        status: 'Active'
      };
      setUsers([...users, newUser]);
      setCurrentUser(newUser);
      navigate('/');
    }
  };

  return (
    <div className="login-page container fade-in">
      <div className="login-box">
        <h2 className="login-title">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>
          )}
          
          <div className="form-group">
            <label>{isLogin ? 'Username or Email' : 'Username'}</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="btn-primary login-submit-btn">
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <div className="login-switch">
          {isLogin ? (
            <p>Don't have an account? <span onClick={() => setIsLogin(false)}>Sign up now</span></p>
          ) : (
            <p>Already have an account? <span onClick={() => setIsLogin(true)}>Login</span></p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
