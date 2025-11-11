'use client';

import React, { useEffect, useState, useCallback } from 'react';
import API from '../api'; // axios instance
import { useCart } from '../cartContext';
import './Addons.css';

function Addons() {
  const { addToCart } = useCart();
  const [additions, setAdditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ دالة محسنة لجلب جميع الإضافات
  const fetchAllAddons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 جاري جلب الإضافات...');
      
      // ✅ استخدم المسار الصحيح
      const response = await API.get('menu/meals/?category=addons');
      
      console.log('📦 response كامل:', response);
      console.log('📦 response.data:', response.data);
      
      let data = [];
      
      // ✅ معالجة مختلف أشكال الاستجابة
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        // تنسيق ViewSet مع success و data
        data = response.data.data;
      } else if (Array.isArray(response.data)) {
        // تنسيق array مباشر
        data = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        // تنسيق pagination
        data = response.data.results;
      } else {
        console.warn('⚠️ تنسيق البيانات غير متوقع:', response.data);
        data = [];
      }
      
      // ✅ تصفية الإضافات فقط (للإحتياط)
      const addonsFromPage = data.filter(item => 
        item && item.category === 'addons'
      );
      
      console.log(`✅ تم جلب ${addonsFromPage.length} إضافة`);
      console.log('📋 قائمة الإضافات:', addonsFromPage);
      
      setAdditions(addonsFromPage);
      
    } catch (err) {
      console.error('❌ خطأ أثناء تحميل الإضافات:', err);
      
      // ✅ رسالة خطأ أكثر وضوحاً
      let errorMessage = 'فشل في تحميل الإضافات. يرجى المحاولة مرة أخرى.';
      
      if (err.response) {
        // الخطأ من السيرفر
        console.error('📊 تفاصيل خطأ السيرفر:', err.response);
        
        if (err.response.status === 404) {
          errorMessage = 'لم يتم العثور على الإضافات. تأكد من صحة المسار.';
        } else if (err.response.status === 500) {
          errorMessage = 'خطأ في السيرفر. يرجى المحاولة لاحقاً.';
        } else if (err.response.data && err.response.data.detail) {
          errorMessage = err.response.data.detail;
        }
      } else if (err.request) {
        // لم تصل الطلبة للسيرفر
        errorMessage = 'تعذر الاتصال بالسيرفر. تأكد من تشغيل السيرفر على http://127.0.0.1:8000';
        console.error('❌ لم تصل الطلبة:', err.request);
      } else {
        errorMessage = 'حدث خطأ غير متوقع.';
      }
      
      setError(errorMessage);
      setAdditions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllAddons();
  }, [fetchAllAddons]);

  const handleAddToCart = useCallback(
    (addition) => {
      addToCart({
        ...addition,
        quantity: 1,
        isAddition: true,
        cartKey: `addition-${addition.id}-${Date.now()}`,
      });
      
      // ✅ إشعار نجاح الإضافة
      alert(`✅ تم إضافة "${addition.name}" إلى السلة`);
    },
    [addToCart]
  );

  const handleRetry = () => {
    fetchAllAddons();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">جاري تحميل الإضافات...</p>
        <p className="loading-subtext">يرجى الانتظار</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-illustration">⚠️</div>
        <h2 className="error-title">حدث خطأ</h2>
        <p className="error-text">{error}</p>
        <div className="error-actions">
          <button onClick={handleRetry} className="retry-button">
            🔄 إعادة المحاولة
          </button>
          <a href="/" className="home-button">
            🏠 الصفحة الرئيسية
          </a>
        </div>
      </div>
    );
  }

  if (additions.length === 0) {
    return (
      <div className="empty-container">
        <div className="empty-illustration">🍕</div>
        <h2 className="empty-title">لا توجد إضافات حالياً</h2>
        <p className="empty-text">سيتم إضافة المزيد من الإضافات قريباً</p>
        <div className="empty-actions">
          <a href="/" className="back-button">← العودة للقائمة الرئيسية</a>
          <button onClick={handleRetry} className="refresh-button">
            🔄 تحديث
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="addons-page">
      {/* Header */}
      <div className="addons-header">
        <div className="header-content">
          <h1 className="addons-title">🍽️ الإضافات</h1>
          <p className="addons-subtitle">
            اختر من مجموعة الإضافات اللذيذة ({additions.length} إضافة متاحة)
          </p>
        </div>
      </div>

      <div className="addons-container">
        <div className="addons-grid">
          {additions.map((addition) => (
            <div
              key={addition.id}
              className="addon-card"
            >
              <div className="image-container">
                {addition.image ? (
                  <img
                    src={
                      addition.image.startsWith('http')
                        ? addition.image
                        : `http://127.0.0.1:8000${addition.image}`
                    }
                    alt={addition.name}
                    className="addon-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className="placeholder-image"
                  style={{ display: addition.image ? 'none' : 'flex' }}
                >
                  <span className="placeholder-icon">🍽️</span>
                </div>
              </div>
              
              <div className="card-content">
                <h2 className="card-title">{addition.name}</h2>
                
                {addition.description && (
                  <div className="card-description">
                    <p className="description-text">{addition.description}</p>
                  </div>
                )}

                <div className="card-footer">
                  <div className="price-section">
                    <div className="price">{addition.price || 0} ج.م</div>
                    {addition.eastern_sandwich && (
                      <div className="sandwich-price">
                        ساندويتش: {addition.eastern_sandwich} ج.م
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleAddToCart(addition)}
                    className="add-button"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="cart-icon">
                      <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                    أضف للسلة
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Addons;