import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Activate.css';

const Activate = () => {
  const navigate = useNavigate();
  const [activationCode, setActivationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleActivate = async (e) => {
    e.preventDefault();
    
    if (!activationCode.trim()) {
      setMessage('❌ يرجى إدخال كود التفعيل');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/auth/activate/', {
        activation_code: activationCode
      });

      if (response.data.success) {
        setMessage('✅ تم تفعيل الحساب بنجاح! يمكنك الآن تسجيل الدخول');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      if (error.response && error.response.data.error) {
        setMessage(`❌ ${error.response.data.error}`);
      } else {
        setMessage('❌ حدث خطأ أثناء التفعيل');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="activate-container">
      <div className="activate-card">
        <div className="activate-header">
          <h2 className="activate-title">تفعيل الحساب</h2>
          <p className="activate-subtitle">أدخل كود التفعيل الذي وصل إلى بريدك الإلكتروني</p>
        </div>

        {message && (
          <div className={`activate-message ${message.includes('✅') ? 'message-success' : 'message-error'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleActivate} className="activate-form">
          <div className="form-group">
            <label htmlFor="activationCode" className="form-label">كود التفعيل</label>
            <input
              type="text"
              id="activationCode"
              value={activationCode}
              onChange={(e) => setActivationCode(e.target.value)}
              placeholder="أدخل كود التفعيل المكون من 36 حرف"
              className="form-input"
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className={`activate-button ${loading ? 'activate-button:disabled' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <div className="button-content">
                <div className="button-spinner"></div>
                جاري التفعيل...
              </div>
            ) : (
              'تفعيل الحساب'
            )}
          </button>
        </form>

        <div className="activate-footer">
          <p className="footer-text">
            لم تستلم الكود؟{' '}
            <span 
              className="resend-link" 
              onClick={() => setMessage('⏳ سيتم إضافة خاصية إعادة الإرسال قريباً')}
            >
              إعادة إرسال الكود
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Activate;