import React, { useState } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import './Login.css';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="login-page">
      <Navbar />
      
      <main className="login-container container">
        <div className="login-card layer-lowest">
          <header className="login-header">
            <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
            <p>{isLogin ? 'Access your curated wardrobe.' : 'Join the Digital Curator community.'}</p>
          </header>

          <form className="login-form">
            {!isLogin && (
              <Input label="Full Name" id="name" placeholder="Eunike Designer" />
            )}
            <Input label="Email Address" id="email" type="email" placeholder="email@example.com" />
            <Input label="Password" id="password" type="password" placeholder="••••••••" />
            
            {isLogin && (
              <div className="form-utils">
                <a href="#" className="forgot-password">Forgot password?</a>
              </div>
            )}

            <Button size="lg" className="submit-btn" type="button">
              {isLogin ? 'Sign In' : 'Register'}
            </Button>
          </form>

          <footer className="login-footer">
            <p>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button 
                className="switch-btn" 
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? 'Register' : 'Sign In'}
              </button>
            </p>
          </footer>
        </div>

        <div className="login-visual">
          <img src="https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=1200" alt="Login Visual" />
          <div className="visual-overlay">
            <blockquote>"Fashion is the armor to survive the reality of everyday life."</blockquote>
            <cite>— Bill Cunningham</cite>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
