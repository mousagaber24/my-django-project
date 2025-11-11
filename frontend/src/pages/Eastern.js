'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '../cartContext';
import Layout from '../components/Layout';
import './Eastern.css';

function EasternPage() {
  const { addToCart } = useCart();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSandwiches, setSelectedSandwiches] = useState({});

  // جلب البيانات من الـ API عند تحميل الصفحة
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/menu/meals/?category=eastern');
        const data = await res.json();

        if (Array.isArray(data.results)) {
          setMenuItems(data.results);
        } else if (Array.isArray(data)) {
          setMenuItems(data);
        } else {
          setMenuItems([]);
        }
      } catch (err) {
        console.error('❌ Error fetching menu:', err);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const portionOptions = [
    { label: 'سندوتش', priceKey: 'eastern_sandwich' },
    { label: 'ربع', priceKey: 'eastern_quarter' },
    { label: 'نص', priceKey: 'eastern_half' },
    { label: 'دستة', priceKey: 'eastern_full' },
  ];

  // تعديل الباقات مع الأسعار الجديدة
  const packageOptions = [
    { label: 'ربع', sandwiches: 3, price: 3 },   
    { label: 'نص', sandwiches: 6, price: 6 },  
    { label: 'دستة', sandwiches: 12, price: 12 },  
  ];

  const handleAddPortionToCart = (item, portion) => {
    const price = item[portion.priceKey] || 0;

    addToCart({
      ...item,
      portionLabel: portion.label,
      price,
      quantity: 1,
      cartKey: `eastern-${item.id}-${portion.label}-${Date.now()}`,
    });
  };

  const handleSandwichChange = (itemId, count) => {
    const totalSelected = Object.values(selectedSandwiches).reduce((sum, c) => sum + c, 0);
    const currentCount = selectedSandwiches[itemId] || 0;
    
    // التحقق من أن العدد الإجمالي لا يتجاوز 12
    if (totalSelected - currentCount + count > 12) {
      alert('❗ الحد الأقصى لإجمالي السندوتشات هو 12');
      return;
    }

    setSelectedSandwiches(prev => ({
      ...prev,
      [itemId]: Math.max(0, Math.min(count, 12)) // الحد الأقصى 12 لكل عنصر
    }));
  };

  const handleAddPackageToCart = (portion) => {
    // التأكد من أن العدد الكلي للسندوتشات يساوي العدد المطلوب للباقة
    const totalSandwiches = Object.values(selectedSandwiches).reduce((sum, count) => sum + count, 0);
    
    if (totalSandwiches !== portion.sandwiches) {
      alert(`❗ يجب اختيار ${portion.sandwiches} سندوتش بالضبط لطلب ${portion.label}`);
      return;
    }

    // إنشاء تفاصيل الباقة
    const packageDetails = Object.entries(selectedSandwiches)
      .filter(([_, count]) => count > 0)
      .map(([itemId, count]) => {
        const item = menuItems.find(meal => meal.id === parseInt(itemId));
        return {
          item,
          count,
          name: item?.name,
          price: item?.eastern_sandwich || 0
        };
    });

    // استخدام السعر الثابت للباقة فقط - هذا هو التصحيح المهم
    const totalPrice = portion.price;

    // إضافة الباقة كمنتج واحد شامل مع تفاصيل العرض
    const packageDescription = packageDetails
      .map(detail => `${detail.count} × ${detail.name}`)
      .join(' + ');

    // إنشاء اسم العرض بشكل واضح
    const packageName = portion.label === 'ربع' ? 'عرض ربع دستة شرقية' :
                       portion.label === 'نص' ? 'عرض نصف دستة شرقية' :
                       'عرض دستة شرقية كاملة';

    // التصحيح: استخدام السعر الثابت فقط وعدم إضافة extras التي تسبب ازدواجية في الحساب
    addToCart({
      id: `eastern-package-${portion.label}-${Date.now()}`,
      name: packageName,
      description: `باقة ${portion.label} دستة شرقية تشمل: ${packageDescription}`,
      price: totalPrice, // السعر الثابت فقط
      quantity: 1,
      cartKey: `eastern-package-${portion.label}-${Date.now()}`,
      isOffer: true, // تمييز المنتج كعرض مميز
      portionLabel: `${portion.label} دستة`,
      // إزالة extras لأنها تسبب ازدواجية في الحساب
      packageDetails: packageDetails,
      image: '/api/placeholder/300/200' // صورة افتراضية للعرض
    });

    // تفريغ الاختيارات بعد الإضافة
    setSelectedSandwiches({});
    alert(`✅ تم إضافة ${packageName} إلى السلة\nالسعر: ${totalPrice} ج.م\nالتفاصيل: ${packageDescription}`);
  };

  const getTotalSelectedSandwiches = () => {
    return Object.values(selectedSandwiches).reduce((sum, count) => sum + count, 0);
  };

  const getRemainingSandwiches = () => {
    return 12 - getTotalSelectedSandwiches();
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">جاري تحميل المنيو...</p>
        </div>
      </Layout>
    );
  }

  if (menuItems.length === 0) {
    return (
      <Layout>
        <div className="empty-container">
          <div className="empty-illustration">🍗</div>
          <h2 className="empty-title">لا توجد أطباق شرقية حالياً</h2>
          <p className="empty-text">سيتم إضافة المزيد من الأطباق قريباً</p>
          <a href="/" className="back-button">← العودة للقائمة الرئيسية</a>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="eastern-page">
        {/* Header */}
        <div className="eastern-header">
          <div className="header-content">
            <h1 className="eastern-title">🍽️ المطبخ الشرقي</h1>
            <p className="eastern-subtitle">استمتع بأشهى الأطباق الشرقية الأصيلة</p>
          </div>
        </div>

        <div className="eastern-container">
          {/* الكارد المميز - باقة السندوتشات */}
          <div className="featured-card">
            <div className="featured-header">
              <h2 className="featured-title">🎯 باقات السندوتشات الشرقية</h2>
              <p className="featured-subtitle">اصنع باقتك الخاصة من السندوتشات (الحد الأقصى 12 سندوتش)</p>
            </div>
            
            <div className="featured-content">
              <div className="selection-section">
                <div className="counter-info">
                  <span>السندوتشات المختارة: {getTotalSelectedSandwiches()}/12</span>
                  <span className="remaining-text">متبقي: {getRemainingSandwiches()}</span>
                </div>
                
                <h3 className="selection-title">اختر السندوتشات المطلوبة:</h3>
                <div className="sandwiches-grid">
                  {menuItems.map((item) => (
                    <div key={item.id} className="sandwich-item">
                      <div className="sandwich-info">
                        <span className="sandwich-name">{item.name}</span>
                        <span className="sandwich-price">{item.eastern_sandwich || 0} ج.م للسندوتش</span>
                      </div>
                      <div className="counter-container">
                        <button
                          onClick={() => handleSandwichChange(item.id, (selectedSandwiches[item.id] || 0) - 1)}
                          disabled={(selectedSandwiches[item.id] || 0) <= 0}
                          className={`counter-button ${(selectedSandwiches[item.id] || 0) <= 0 ? 'counter-button:disabled' : ''}`}
                        >
                          -
                        </button>
                        <span className="counter-value">
                          {selectedSandwiches[item.id] || 0}
                        </span>
                        <button
                          onClick={() => handleSandwichChange(item.id, (selectedSandwiches[item.id] || 0) + 1)}
                          disabled={getRemainingSandwiches() <= 0}
                          className={`counter-button ${getRemainingSandwiches() <= 0 ? 'counter-button:disabled' : ''}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="total-section">
                  <div className="total-info">
                    <span>إجمالي السندوتشات المختارة:</span>
                    <span className="total-count">{getTotalSelectedSandwiches()}</span>
                  </div>
                </div>
              </div>

              <div className="packages-section">
                <h3 className="packages-title">اختر الباقة المناسبة:</h3>
                <div className="packages-grid">
                  {packageOptions.map(portion => (
                    <div key={portion.label} className="package-option">
                      <div className="package-header">
                        <span className="package-label">باقة {portion.label}</span>
                        <span className="package-sandwiches">{portion.sandwiches} سندوتش</span>
                      </div>
                      <div className="package-price">
                        <span className="price-value">{portion.price} ج.م</span>
                      </div>
                      <p className="package-description">
                        {portion.label === 'ربع' && 'مثالية للفرد (3 سندوتشات)'}
                        {portion.label === 'نص' && 'تناسب 2-3 أشخاص (6 سندوتشات)'}
                        {portion.label === 'دستة' && 'تناسب 4-6 أشخاص (12 سندوتش)'}
                      </p>
                      <button
                        onClick={() => handleAddPackageToCart(portion)}
                        disabled={getTotalSelectedSandwiches() !== portion.sandwiches}
                        className={`add-package-button ${getTotalSelectedSandwiches() !== portion.sandwiches ? 'add-package-button:disabled' : ''}`}
                      >
                        {getTotalSelectedSandwiches() === portion.sandwiches ? (
                          <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="cart-icon">
                              <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                            </svg>
                            أضف الباقة - {portion.price} ج.م
                          </>
                        ) : (
                          `اختر ${portion.sandwiches} سندوتش`
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* الكروت المنفصلة لكل وجبة */}
          <div className="separate-section">
            <h2 className="separate-title">الطلبات المنفصلة</h2>
            <div className="eastern-grid">
              {menuItems.map(item => (
                <div
                  key={item.id}
                  className="eastern-card"
                >
                  <div className="image-container">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="eastern-image"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMyMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMyMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNGM0YzRjMiLz48cGF0aCBkPSJNMTYwIDEwMEwxMTAgNzVMMTYwIDUwTDIxMCA3NUwxNjAgMTAwWiIgZmlsbD0iI0NEQ0RDRCIvPjwvc3ZnPg==';
                        }}
                      />
                    ) : (
                      <div className="placeholder-image">
                        <span className="placeholder-icon">🍽️</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="card-content">
                    <h2 className="card-title">{item.name}</h2>
                    
                    <div className="portion-grid">
                      {portionOptions.map(portion => {
                        const price = item[portion.priceKey] || 0;
                        return (
                          <button
                            key={portion.label}
                            onClick={() => handleAddPortionToCart(item, portion)}
                            className="portion-button"
                          >
                            <div className="portion-info">
                              <span className="portion-label">{portion.label}</span>
                              <span className="portion-price">{price} ج.م</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}

export default EasternPage;