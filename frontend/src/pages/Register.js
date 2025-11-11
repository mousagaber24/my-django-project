import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    full_name: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'اسم المستخدم مطلوب';
    } else if (formData.username.length < 3) {
      newErrors.username = 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'تأكيد كلمة المرور مطلوب';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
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
      const response = await axios.post('http://localhost:8000/api/auth/register/', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name
      });

      if (response.data.success) {
        setMessage('✅ تم إنشاء الحساب بنجاح! يرجى تفعيل الحساب عبر البريد الإلكتروني');
        
        setFormData({
          username: '',
          email: '',
          password: '',
          confirmPassword: '',
          full_name: ''
        });

        setTimeout(() => {
          navigate('/activate');
        }, 3000);
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.response && error.response.data) {
        const serverError = error.response.data;
        if (serverError.error) {
          setMessage(`❌ ${serverError.error}`);
        } else if (serverError.details) {
          setMessage(`❌ ${serverError.details}`);
        }
      } else {
        setMessage('❌ حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <h2 className="register-title">إنشاء حساب جديد</h2>
          <p className="register-subtitle">انضم إلينا وابدأ طلبك الأول</p>
        </div>

        {message && (
          <div className={`register-message ${
            message.includes('✅') ? 'register-success-message' : 'register-error-message'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <div className="register-form-group">
            <label htmlFor="full_name" className="register-label">الاسم الكامل (اختياري)</label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="أدخل اسمك الكامل"
              className="register-input"
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="username" className="register-label">اسم المستخدم *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={`register-input ${errors.username ? 'register-input-error' : ''}`}
              placeholder="اختر اسم مستخدم فريد"
              required
            />
            {errors.username && <span className="register-error-text">{errors.username}</span>}
          </div>

          <div className="register-form-group">
            <label htmlFor="email" className="register-label">البريد الإلكتروني *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`register-input ${errors.email ? 'register-input-error' : ''}`}
              placeholder="example@email.com"
              required
            />
            {errors.email && <span className="register-error-text">{errors.email}</span>}
          </div>

          <div className="register-form-group">
            <label htmlFor="password" className="register-label">كلمة المرور *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`register-input ${errors.password ? 'register-input-error' : ''}`}
              placeholder="6 أحرف على الأقل"
              required
            />
            {errors.password && <span className="register-error-text">{errors.password}</span>}
          </div>

          <div className="register-form-group">
            <label htmlFor="confirmPassword" className="register-label">تأكيد كلمة المرور *</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`register-input ${errors.confirmPassword ? 'register-input-error' : ''}`}
              placeholder="أعد إدخال كلمة المرور"
              required
            />
            {errors.confirmPassword && <span className="register-error-text">{errors.confirmPassword}</span>}
          </div>

          <button 
            type="submit" 
            className={`register-button ${loading ? 'register-button-disabled' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <div className="register-button-content">
                <div className="register-spinner"></div>
                جاري إنشاء الحساب...
              </div>
            ) : (
              'إنشاء الحساب'
            )}
          </button>
        </form>

        <div className="register-footer">
          <p className="register-footer-text">
            لديك حساب بالفعل؟{' '}
            <Link to="/login" className="register-link">
              سجل الدخول هنا
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;