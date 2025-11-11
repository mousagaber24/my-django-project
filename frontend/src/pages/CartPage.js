'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useCart } from '../cartContext';
import { useAuth } from '../AuthContext';
import './CartPage.css';

const CartPage = () => {
  const { cartItems = [], removeFromCart, clearCart } = useCart();
  const { user, isAuthenticated, api } = useAuth();

  const [locationUrl, setLocationUrl] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [locationError, setLocationError] = useState('');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // حالة لتتبع الصور التي فشل تحميلها
  const [failedImages, setFailedImages] = useState(new Set());

  // حساب المجموع وعدد العناصر مباشرة مع التأكد من أن الأسعار أرقام
  const totalPrice = cartItems.reduce((total, item) => {
    const itemPrice = Number(item.price) || 0;
    const itemQuantity = Number(item.quantity) || 1;
    
    const extrasPrice = (item.extras || []).reduce((sum, extra) => {
      return sum + (Number(extra.price) || 0) * (Number(extra.quantity) || 1);
    }, 0);
    
    return total + ((itemPrice + extrasPrice) * itemQuantity);
  }, 0);

  const totalItemsCount = cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  // تعبئة بيانات المستخدم
  useEffect(() => {
    if (user && isAuthenticated) {
      if (user.name || user.username) {
        setCustomerName(prev => prev || user.name || user.username);
      }
      
      if (user.phone) {
        setCustomerPhone(prev => prev || user.phone);
      }
      
      if (user.email) {
        setCustomerEmail(prev => prev || user.email);
      }
    }
  }, [user, isAuthenticated]);

  // دالة التعامل مع خطأ تحميل الصور
  const handleImageError = useCallback((itemKey, imageUrl) => {
    console.log(`❌ فشل تحميل الصورة للعنصر ${itemKey}: ${imageUrl}`);
    setFailedImages(prev => new Set([...prev, `${itemKey}-${imageUrl}`]));
  }, []);

  // دالة الحصول على رابط الصورة الآمن
  const getSafeImageUrl = useCallback((item, itemKey) => {
    const imageUrl = item.image || '/default-food.jpg';
    
    // إذا فشلت هذه الصورة من قبل، استخدم الصورة الافتراضية
    if (failedImages.has(`${itemKey}-${imageUrl}`)) {
      return '/default-food.jpg';
    }
    
    // إذا كانت الصورة الافتراضية، لا تضيف timestamp
    if (imageUrl === '/default-food.jpg') {
      return imageUrl;
    }
    
    // إضافة timestamp للصور الخارجية لمنع التخزين المؤقت
    try {
      const url = new URL(imageUrl, window.location.origin);
      if (url.hostname !== window.location.hostname) {
        return `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}t=${Date.now()}`;
      }
    } catch (e) {
      // إذا كان الرابط غير صالح، استخدم الصورة الافتراضية
      return '/default-food.jpg';
    }
    
    return imageUrl;
  }, [failedImages]);

  // دالة حفظ الطلب في السيرفر - مُحسنة
  const saveOrderToBackend = async (orderData) => {
    try {
      console.log('🔄 محاولة حفظ الطلب في السيرفر:', orderData);
      
      const response = await api.post('/orders/create/', orderData);
      
      if (response.data.success) {
        console.log('✅ تم حفظ الطلب بنجاح:', response.data);
        return response.data;
      } else {
        throw new Error(response.data.error || 'فشل في حفظ الطلب');
      }

    } catch (error) {
      console.error('❌ خطأ في حفظ الطلب:', error);
      
      let errorMessage = 'فشل في حفظ الطلب في النظام';
      
      if (error.response?.data) {
        const serverError = error.response.data;
        
        if (serverError.error) {
          errorMessage = serverError.error;
        } else if (serverError.errors) {
          errorMessage = Object.values(serverError.errors).flat().join(', ');
        } else if (serverError.detail) {
          errorMessage = serverError.detail;
        } else if (typeof serverError === 'string') {
          errorMessage = serverError;
        }
        
        // ✅ معالجة الخطأ المحدد الذي واجهته
        if (errorMessage.includes('unsupported operand type(s) for +=') || 
            errorMessage.includes('int') && errorMessage.includes('str')) {
          errorMessage = 'خطأ في حساب السعر: تأكد من أن جميع الأسعار أرقاماً وليست نصوصاً';
        }
      } else if (error.request) {
        errorMessage = 'تعذر الاتصال بالخادم - تأكد من تشغيل السيرفر';
      } else {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  };

  // دالة إرسال الواتساب
  const sendToWhatsApp = (additionalNote = '') => {
    const whatsappNumber = '201274386870';
    
    let message = '🍕 *طلب جديد* %0A%0A';
    message += `👤 *الاسم:* ${encodeURIComponent(customerName)}%0A`;
    message += `📞 *الهاتف:* ${encodeURIComponent(customerPhone)}%0A`;
    
    if (customerEmail) {
      message += `📧 *البريد:* ${encodeURIComponent(customerEmail)}%0A`;
    }
    
    message += '%0A📦 *تفاصيل الطلب:*%0A';
    
    cartItems.forEach((item, index) => {
      message += `%0A*${index + 1}. ${encodeURIComponent(item.name || 'منتج')}*`;
      if (item.portionLabel) {
        message += ` (${encodeURIComponent(item.portionLabel)})`;
      }
      message += `%0A   ╰─ ×${item.quantity || 1} - ${(Number(item.price) || 0) * (Number(item.quantity) || 1)} ج.م`;
      
      if (item.extras && item.extras.length > 0) {
        item.extras.forEach(extra => {
          message += `%0A   ╰─ ➕ ${encodeURIComponent(extra.name)} ×${extra.quantity || 1} - ${Number(extra.price) || 0} ج.م`;
        });
      }
    });
    
    message += `%0A%0A💰 *المجموع النهائي:* ${totalPrice} ج.م%0A`;
    
    if (manualAddress.trim()) {
      message += `%0A📍 *العنوان:* ${encodeURIComponent(manualAddress.trim())}%0A`;
    }
    
    if (locationUrl) {
      message += `%0A🗺️ *رابط الموقع:* ${encodeURIComponent(locationUrl)}%0A`;
    }
    
    if (specialRequests) {
      message += `%0A📝 *ملاحظات:* ${encodeURIComponent(specialRequests)}%0A`;
    }
    
    if (additionalNote) {
      message += `%0a💡 *${encodeURIComponent(additionalNote)}*%0A`;
    }
    
    message += '%0A%0Aشكراً لك! 🎉';
    
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=${message}`;
    window.open(whatsappLink, '_blank');
    alert('✅ تم إرسال الطلب إلى واتساب بنجاح!');
  };

  // دالة الحصول على الموقع
  const handleGetLocation = async () => {
    setLocationError('');
    setIsLocationLoading(true);
    
    if (!navigator.geolocation) {
      setLocationError('جهازك لا يدعم تحديد الموقع.');
      setIsLocationLoading(false);
      return;
    }

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          enableHighAccuracy: true
        });
      });
      
      const url = `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
      setLocationUrl(url);
      setLocationError('');
      
    } catch (error) {
      setLocationError('لم نتمكن من الحصول على موقعك — اكتب العنوان يدوياً.');
    } finally {
      setIsLocationLoading(false);
    }
  };

  // دالة الطلب عبر واتساب - مُحسنة
  const handleWhatsAppOrder = async () => {
    if (!manualAddress.trim() && !locationUrl) {
      setPayError('الرجاء تحديد العنوان أولاً.');
      return;
    }

    if (!customerName.trim()) {
      setPayError('الرجاء إدخال الاسم.');
      return;
    }

    if (!customerPhone.trim()) {
      setPayError('الرجاء إدخال رقم الهاتف.');
      return;
    }

    if (!cartItems.length) {
      setPayError('السلة فارغة.');
      return;
    }

    try {
      setPaying(true);
      setPayError('');

      const deliveryAddress = manualAddress.trim() || locationUrl;
      
      // ✅ التأكد من أن جميع الأسعار أرقام
      const orderData = {
        items: cartItems.map(item => ({
          id: item.id || `item-${Date.now()}`,
          name: item.name || 'منتج',
          price: Number(item.price) || 0, // ✅ تحويل إلى رقم
          quantity: Number(item.quantity) || 1, // ✅ تحويل إلى رقم
          portionLabel: item.portionLabel || '',
          extras: (item.extras || []).map(extra => ({
            ...extra,
            price: Number(extra.price) || 0, // ✅ تحويل إلى رقم
            quantity: Number(extra.quantity) || 1 // ✅ تحويل إلى رقم
          })),
          isOffer: Boolean(item.isOffer),
          packageDetails: item.packageDetails || []
        })),
        total_price: Number(totalPrice), // ✅ تحويل إلى رقم
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim() || null,
        address: deliveryAddress,
        location_url: locationUrl || '',
        special_requests: specialRequests.trim() || '',
        payment_method: 'cash'
      };

      console.log('📦 بيانات الطلب المرسلة:', orderData);

      try {
        const orderResult = await saveOrderToBackend(orderData);
        sendToWhatsApp('✅ تم حفظ الطلب في النظام - رقم الطلب: ' + (orderResult.order_number || 'N/A'));
        
        if (clearCart) {
          clearCart();
        }
        
      } catch (saveError) {
        console.error('❌ فشل حفظ الطلب:', saveError);
        sendToWhatsApp(`⚠️ ملاحظة: لم يتم حفظ الطلب في النظام - ${saveError.message}`);
      }
      
    } catch (error) {
      console.error('❌ خطأ في إرسال الطلب:', error);
      setPayError(error.message || 'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setPaying(false);
    }
  };

  // دالة حذف عنصر
  const handleRemoveItem = (itemKey) => {
    if (window.confirm('هل تريد حذف هذا العنصر من السلة؟')) {
      removeFromCart(itemKey);
    }
  };

  // دالة تفريغ السلة
  const handleClearCart = () => {
    if (window.confirm(`هل تريد تفريغ السلة بالكامل؟ سيتم حذف ${totalItemsCount} عنصر.`)) {
      if (clearCart) {
        clearCart();
      }
    }
  };

  return (
    <main className="cart-page">
      <div className="cart-header">
        <div className="header-content">
          <h1 className="cart-title">🛒 سلة التسوق</h1>
          <div className="cart-stats">
            <span className="items-count">{totalItemsCount} عنصر</span>
            <span className="total-price">{totalPrice} ج.م</span>
          </div>
        </div>
      </div>

      <div className="cart-container">
        {!cartItems.length ? (
          <div className="empty-state">
            <div className="empty-illustration">🛒</div>
            <h2 className="empty-title">سلة التسوق فارغة</h2>
            <p className="empty-text">لم تقم بإضافة أي منتجات إلى سلة التسوق بعد</p>
            <a href="/" className="continue-shopping-btn">
              ← متابعة التسوق
            </a>
          </div>
        ) : (
          <div className="cart-layout">
            {/* عناصر السلة */}
            <div className="left-column">
              <div className="cart-section">
                <div className="section-header">
                  <h2 className="section-title">عناصر الطلب ({cartItems.length})</h2>
                  <button 
                    onClick={handleClearCart}
                    className="clear-cart-btn"
                  >
                    🗑️ تفريغ الكل
                  </button>
                </div>

                <div className="items-list">
                  {cartItems.map((item, index) => {
                    const itemKey = item.key || index;
                    const safeImageUrl = getSafeImageUrl(item, itemKey);
                    const isDefaultImage = safeImageUrl === '/default-food.jpg';
                    
                    return (
                      <div 
                        key={itemKey} 
                        className="cart-item"
                      >
                        <div className="item-image-container">
                          {!isDefaultImage ? (
                            <img 
                              src={safeImageUrl} 
                              alt={item.name} 
                              className="item-image"
                              onError={() => handleImageError(itemKey, item.image)}
                              loading="lazy"
                            />
                          ) : (
                            <div className="item-image-placeholder">
                              🍕
                            </div>
                          )}
                          {item.quantity > 1 && (
                            <div className="quantity-badge">
                              {item.quantity}
                            </div>
                          )}
                        </div>
                        
                        <div className="item-details">
                          <div className="item-header">
                            <h3 className="item-name">{item.name}</h3>
                            <div className="item-price">
                              {((Number(item.price) || 0) * (Number(item.quantity) || 1))} ج.م
                            </div>
                          </div>
                          
                          {item.portionLabel && (
                            <div className="portion-tag">{item.portionLabel}</div>
                          )}
                          
                          {item.extras?.length > 0 && (
                            <div className="extras-list">
                              {item.extras.map((ex, i) => (
                                <span key={i} className="extra-tag">
                                  + {ex.name} × {ex.quantity || 1}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          <div className="item-actions">
                            <button 
                              onClick={() => handleRemoveItem(item.key)}
                              className="remove-btn"
                            >
                              🗑️ حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ملخص الطلب */}
            <div className="right-column">
              <div className="order-summary">
                <div className="summary-header">
                  <h3 className="summary-title">ملخص الطلب</h3>
                  {isAuthenticated && (
                    <div className="user-badge">
                      ✅ مسجل دخول
                    </div>
                  )}
                </div>
                
                <div className="summary-content">
                  <div className="summary-row">
                    <span>عدد العناصر</span>
                    <span>{totalItemsCount}</span>
                  </div>
                  
                  <div className="summary-row">
                    <span>المجموع النهائي</span>
                    <span className="final-price">{totalPrice} ج.م</span>
                  </div>
                </div>

                {/* معلومات العميل */}
                <div className="customer-section">
                  <h4 className="customer-title">👤 معلومات العميل</h4>
                  
                  <div className="input-group">
                    <input
                      type="text"
                      placeholder="الاسم الكامل *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="text-input"
                      required
                    />
                  </div>
                  
                  <div className="input-group">
                    <input
                      type="tel"
                      placeholder="رقم الهاتف *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="text-input"
                      required
                    />
                  </div>
                  
                  <div className="input-group">
                    <input
                      type="email"
                      placeholder="البريد الإلكتروني (اختياري)"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="text-input"
                    />
                  </div>
                  
                  <div className="input-group">
                    <textarea
                      placeholder="ملاحظات أو طلبات خاصة (اختياري)"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      className="textarea"
                      rows="3"
                    />
                  </div>
                </div>

                {/* العنوان */}
                <div className="delivery-section">
                  <h4 className="delivery-title">📍 عنوان التوصيل</h4>
                  
                  <button 
                    onClick={handleGetLocation}
                    disabled={isLocationLoading}
                    className={isLocationLoading ? "location-btn-disabled" : "location-btn"}
                  >
                    {isLocationLoading ? '⏳ جاري تحديد الموقع...' : '📍 استخدام موقعي الحالي'}
                  </button>
                  
                  <div className="address-input-container">
                    <input
                      type="text"
                      placeholder="أو اكتب عنوانك يدوياً... *"
                      value={manualAddress}
                      onChange={(e) => setManualAddress(e.target.value)}
                      className="address-input"
                      required
                    />
                  </div>
                  
                  {locationError && (
                    <div className="error-message">
                      {locationError}
                    </div>
                  )}
                </div>

                {/* زر الإرسال */}
                <div className="action-buttons">
                  <button 
                    onClick={handleWhatsAppOrder}
                    disabled={paying || !customerName.trim() || !customerPhone.trim() || (!manualAddress.trim() && !locationUrl)}
                    className={
                      (paying || !customerName.trim() || !customerPhone.trim() || (!manualAddress.trim() && !locationUrl))
                        ? "whatsapp-btn-disabled" 
                        : "whatsapp-btn"
                    }
                  >
                    {paying ? (
                      '⏳ جاري الإرسال...'
                    ) : (
                      '📱 إرسال الطلب عبر واتساب'
                    )}
                  </button>
                  
                  {payError && (
                    <div className="error-message">
                      ⚠️ {payError}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default CartPage;