'use client';

import React, { useEffect, useState, useCallback } from 'react';
import API from '../api';
import { useCart } from '../cartContext';
import Layout from '../components/Layout';
import './Offers.css';

export default function OffersPage() {
  const { addToCart } = useCart();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // جلب العروض من الـBackend
  useEffect(() => {
    const fetchOffers = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🔄 جاري جلب العروض...');
        
        // ✅ المسار الصحيح - إضافة 'menu/'
        const response = await API.get('menu/meals/', { 
          params: { category: 'offers' } 
        });
        
        console.log('📦 response كامل:', response);
        console.log('📦 response.data:', response.data);
        
        let data = [];
        
        // ✅ معالجة جميع التنسيقات المحتملة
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
        
        console.log(`✅ تم جلب ${data.length} عرض`);
        setOffers(data);
        
      } catch (err) {
        console.error('❌ خطأ أثناء تحميل العروض:', err);
        
        let errorMessage = 'فشل في تحميل العروض. يرجى المحاولة مرة أخرى.';
        
        if (err.response) {
          if (err.response.status === 404) {
            errorMessage = 'لم يتم العثور على العروض. تأكد من صحة المسار.';
          } else if (err.response.status === 500) {
            errorMessage = 'خطأ في السيرفر. يرجى المحاولة لاحقاً.';
          }
        } else if (err.request) {
          errorMessage = 'تعذر الاتصال بالسيرفر. تأكد من تشغيل السيرفر.';
        }
        
        setError(errorMessage);
        setOffers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  const handleAddToCart = useCallback(
    (offer) => {
      addToCart({
        ...offer,
        quantity: 1,
        cartKey: `offer-${offer.id}-${Date.now()}`,
        price: offer.price || 0,
        isOffer: true
      });
      
      // ✅ إشعار نجاح الإضافة
      alert(`✅ تم إضافة "${offer.name}" إلى السلة`);
    },
    [addToCart]
  );

  const handleRetry = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">جاري تحميل العروض...</p>
          <p className="loading-subtext">يرجى الانتظار</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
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
      </Layout>
    );
  }

  if (offers.length === 0) {
    return (
      <Layout>
        <div className="empty-container">
          <div className="empty-illustration">🎁</div>
          <h2 className="empty-title">لا توجد عروض حالياً</h2>
          <p className="empty-text">سيتم إضافة عروض جديدة قريباً</p>
          <div className="empty-actions">
            <a href="/" className="back-button">← العودة للقائمة الرئيسية</a>
            <button onClick={handleRetry} className="refresh-button">
              🔄 تحديث
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="offers-page">
        {/* Header */}
        <div className="offers-header">
          <div className="header-content">
            <h1 className="offers-title">🎁 العروض الخاصة</h1>
            <p className="offers-subtitle">استفد من عروضنا الحصرية بأسعار مميزة</p>
            <div className="stats-container">
              <span className="stat-item">{offers.length} عرض متاح</span>
              <span className="stat-item">🔥 عروض محدودة</span>
            </div>
          </div>
        </div>

        <div className="offers-container">
          <div className="offers-grid">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="offer-card"
              >
                {/* Badge for Offers */}
                <div className="offer-badge">عرض خاص</div>
                
                <div className="image-container">
                  {offer.image ? (
                    <img
                      src={
                        offer.image.startsWith('http')
                          ? offer.image
                          : `http://127.0.0.1:8000${offer.image}`
                      }
                      alt={offer.name}
                      className="offer-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div 
                    className="placeholder-image"
                    style={{ display: offer.image ? 'none' : 'flex' }}
                  >
                    <span className="placeholder-icon">🎁</span>
                  </div>
                </div>
                
                <div className="card-content">
                  <h2 className="card-title">{offer.name}</h2>
                  
                  <div className="card-description">
                    <p className="description-text">
                      {offer.description || 'عرض مميز بأسعار خاصة'}
                    </p>
                  </div>

                  <div className="card-footer">
                    <div className="price-container">
                      <div className="price">{offer.price || 0} ج.م</div>
                      {offer.original_price && offer.original_price > offer.price && (
                        <div className="original-price">{offer.original_price} ج.م</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddToCart(offer)}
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
    </Layout>
  );
}