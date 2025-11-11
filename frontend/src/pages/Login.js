import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login, user } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // مسح الخطأ عند البدء في الكتابة
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // مسح الرسالة العامة
    if (message) {
      setMessage('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'اسم المستخدم مطلوب';
    }
    
    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 4) {
      newErrors.password = 'كلمة المرور يجب أن تكون 4 أحرف على الأقل';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('🔄 بدء تسجيل الدخول...', { username: formData.username });
      
      const result = await login(formData.username, formData.password);

      console.log('📋 نتيجة تسجيل الدخول:', result);

      if (result.success) {
        setMessage('✅ تم تسجيل الدخول بنجاح!');
        
        console.log('👤 بيانات المستخدم بعد التسجيل:', result.user);
        console.log('🔐 صلاحية المستخدم:', {
          is_admin: result.user?.is_admin,
          is_staff: result.user?.is_staff, 
          is_superuser: result.user?.is_superuser
        });
        
        // التوجيه بعد تسجيل الدخول
        setTimeout(() => {
          // ✅ التحقق من الصلاحيات بشكل صحيح
          const isUserAdmin = result.user?.is_admin || result.user?.is_staff || result.user?.is_superuser;
          
          console.log('🔄 التحقق من الصلاحيات:', {
            is_admin: result.user?.is_admin,
            is_staff: result.user?.is_staff,
            is_superuser: result.user?.is_superuser,
            finalDecision: isUserAdmin ? 'مسؤول' : 'مستخدم عادي'
          });
          
          if (isUserAdmin) {
            console.log('🛠️ توجيه المستخدم المسؤول إلى صفحة الإدارة');
            navigate('/admin-meals');
          } else {
            console.log('👤 توجيه المستخدم العادي إلى الصفحة الرئيسية');
            navigate('/');
          }
        }, 1500);
      } else {
        console.log('❌ فشل تسجيل الدخول:', result.error);
        setMessage(`❌ ${result.error}`);
      }
      
    } catch (error) {
      console.error('❌ خطأ غير متوقع:', error);
      setMessage('❌ حدث خطأ غير متوقع أثناء تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role = 'admin') => {
    const demoAccounts = {
      admin: { username: 'admin', password: 'admin123' },
      user: { username: 'user', password: 'user123' }
    };
    
    setFormData(demoAccounts[role]);
    // مسح الأخطاء والرسائل عند تعبئة بيانات الديمو
    setErrors({});
    setMessage('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            🍕
          </div>
          <h2 className="login-title">تسجيل الدخول</h2>
          <p className="login-subtitle">مرحباً بعودتك إلى مطعمنا!</p>
        </div>

        {message && (
          <div className={`message ${message.includes('✅') ? 'success-message' : 'error-message'}`}>
            {message}
          </div>
        )}

        {/* أزرار الديمو */}
        <div className="demo-section">
          <p className="demo-text">تسجيل دخول تجريبي:</p>
          <div className="demo-buttons">
            <button 
              onClick={() => handleDemoLogin('admin')}
              className="demo-button"
              type="button"
              disabled={loading}
            >
              🛠️ دخول كمسؤول
            </button>
            <button 
              onClick={() => handleDemoLogin('user')}
              className="demo-button"
              type="button"
              disabled={loading}
            >
              👤 دخول كمستخدم
            </button>
          </div>
        </div>

        <div className="login-divider">
          <span className="divider-text">أو</span>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              اسم المستخدم *
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={`form-input ${errors.username ? 'input-error' : ''}`}
              placeholder="أدخل اسم المستخدم..."
              disabled={loading}
              autoComplete="username"
            />
            {errors.username && (
              <span className="error-text">{errors.username}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              كلمة المرور *
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`form-input ${errors.password ? 'input-error' : ''}`}
              placeholder="أدخل كلمة المرور..."
              disabled={loading}
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="error-text">{errors.password}</span>
            )}
          </div>

          <button 
            type="submit" 
            className={`login-button ${loading ? 'login-button:disabled' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <div className="button-content">
                <div className="button-spinner"></div>
                جاري تسجيل الدخول...
              </div>
            ) : (
              '🚀 تسجيل الدخول'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="footer-text">
            ليس لديك حساب؟{' '}
            <Link to="/register" className="nav-link">
              أنشئ حساب جديد
            </Link>
          </p>
          <Link to="/forgot-password" className="forgot-link">
            نسيت كلمة المرور؟
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;