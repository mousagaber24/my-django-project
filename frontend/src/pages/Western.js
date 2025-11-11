'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useCart } from '../cartContext';
import './Western.css';

export default function Western() {
  const { addToCart } = useCart();
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // جلب بيانات الوجبات من الـBackend - بنفس طريقة Eastern
  useEffect(() => {
    const fetchMeals = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const res = await fetch('http://127.0.0.1:8000/api/menu/meals/?category=western');
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        console.log('API Response:', data); // للتصحيح

        // معالجة البيانات بنفس طريقة Eastern
        if (Array.isArray(data.results)) {
          setMeals(data.results);
        } else if (Array.isArray(data)) {
          setMeals(data);
        } else {
          console.warn('بيانات غير متوقعة:', data);
          setMeals([]);
        }
      } catch (err) {
        console.error('❌ خطأ أثناء تحميل الوجبات:', err);
        setError('فشل في تحميل البيانات. يرجى المحاولة مرة أخرى.');
        setMeals([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, []);

  const handleAddToCart = useCallback(
    (meal) => {
      addToCart({ 
        ...meal, 
        quantity: 1, 
        cartKey: `western-${meal.id}-${Date.now()}`,
        price: meal.price || 0
      });
    },
    [addToCart]
  );

  if (loading)
    return (
      <div className="western-loading-container">
        <div className="western-spinner"></div>
        <p className="western-loading-text">جاري تحميل الوجبات...</p>
      </div>
    );

  if (error)
    return (
      <div className="western-error-container">
        <div className="western-error-illustration">⚠️</div>
        <h2 className="western-error-title">حدث خطأ</h2>
        <p className="western-error-text">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="western-retry-button"
        >
          إعادة المحاولة
        </button>
      </div>
    );

  if (!Array.isArray(meals) || meals.length === 0)
    return (
      <div className="western-empty-container">
        <div className="western-empty-illustration">🍔</div>
        <h2 className="western-empty-title">لا توجد وجبات غربية حالياً</h2>
        <p className="western-empty-text">سيتم إضافة المزيد من الوجبات قريباً</p>
        <a href="/" className="western-back-button">← العودة للقائمة الرئيسية</a>
      </div>
    );

  return (
    <main className="western-page">
      {/* Header */}
      <div className="western-header">
        <div className="western-header-content">
          <h1 className="western-title">🍔 المطبخ الغربي</h1>
          <p className="western-subtitle">استمتع بأشهى الوجبات الغربية العالمية</p>
        </div>
      </div>

      <div className="western-container">
        <div className="western-grid">
          {meals.map((meal) => (
            <div
              key={meal.id}
              className="western-card"
            >
              <div className="western-image-container">
                {meal.image ? (
                  <img
                    src={
                      meal.image.startsWith('http')
                        ? meal.image
                        : `http://127.0.0.1:8000${meal.image}`
                    }
                    alt={meal.name || 'وجبة غربية'}
                    className="western-image"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNGM0YzRjMiLz48cGF0aCBkPSJNMTUwIDEwMEwxMDAgNzVMMTUwIDUwTDIwMCA3NUwxNTAgMTAwWiIgZmlsbD0iI0NEQ0RDRCIvPjwvc3ZnPg==';
                    }}
                  />
                ) : (
                  <div className="western-placeholder-image">
                    <span className="western-placeholder-icon">🍔</span>
                  </div>
                )}
              </div>
              
              <div className="western-card-content">
                <h2 className="western-card-title">{meal.name || 'وجبة غربية'}</h2>
                
                <div className="western-description">
                  <p className="western-description-text">
                    {meal.description || 'لا يوجد وصف متاح'}
                  </p>
                </div>

                <div className="western-card-footer">
                  <div className="western-price">{meal.price || 0} ج.م</div>
                  <button
                    onClick={() => handleAddToCart(meal)}
                    className="western-add-button"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="western-cart-icon">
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