// cartContext.js
'use client';

import React, { createContext, useContext, useState, useMemo } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // ✅ دالة مساعدة لإنشاء مفتاح فريد بناءً على محتويات العنصر
  const generateItemKey = (item) => {
    if (!item) return `empty-item-${Date.now()}`;
    
    // الأساس: المعرف والاسم
    const id = item.id || '';
    const name = item.name || '';
    let baseKey = `${String(id)}-${String(name)}`.replace(/\s+/g, '-');
    
    // إضافة معلومات الجزء (portion) إذا كانت موجودة
    if (item.portionLabel) {
      baseKey += `_${String(item.portionLabel).replace(/\s+/g, '-')}`;
    }
    
    if (item.portionPrice) {
      baseKey += `_${String(item.portionPrice)}`;
    }
    
    // إضافة الإضافات إذا كانت موجودة
    if (item.extras && item.extras.length > 0) {
      // ترتيب الإضافات بناءً على المعرف أو الاسم (باستخدام String لتجنب أخطاء localeCompare)
      const sortedExtras = [...item.extras].sort((a, b) => {
        const aValue = String(a.id || a.name || '');
        const bValue = String(b.id || b.name || '');
        return aValue.localeCompare(bValue);
      });
      
      const extrasKey = sortedExtras
        .map(extra => `${String(extra.id || extra.name)}_${extra.quantity || 1}`)
        .join('_');
      baseKey += `_${extrasKey}`;
    }
    
    // إضافة معلومات العروض إذا كانت موجودة
    if (item.isOffer) {
      baseKey += '_offer';
    }
    
    if (item.packageDetails && item.packageDetails.length > 0) {
      // ترتيب packageDetails لتجنب أخطاء localeCompare
      const sortedPackageDetails = [...item.packageDetails].sort((a, b) => {
        const aValue = String(a.id || a.name || '');
        const bValue = String(b.id || b.name || '');
        return aValue.localeCompare(bValue);
      });
      
      const packageKey = sortedPackageDetails
        .map(pkg => String(pkg.id || pkg.name))
        .join('_');
      baseKey += `_${packageKey}`;
    }
    
    return baseKey;
  };

  // ✅ إضافة عنصر للسلة مع تجميع العناصر المتشابهة ومعالجة الأسعار
  const addToCart = (item) => {
    if (!item) {
      console.error('❌ لا يمكن إضافة عنصر فارغ إلى السلة');
      return;
    }

    console.log('🛒 محاولة إضافة عنصر إلى السلة:', item);

    setCartItems(prev => {
      // ✅ التأكد من أن جميع الأسعار أرقام
      const processedItem = {
        ...item,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        extras: (item.extras || []).map(extra => ({
          ...extra,
          price: Number(extra.price) || 0,
          quantity: Number(extra.quantity) || 1
        })),
        packageDetails: (item.packageDetails || []).map(pkg => ({
          ...pkg,
          price: Number(pkg.price) || 0
        }))
      };

      // إنشاء مفتاح بناءً على محتويات العنصر (بدون القيم العشوائية)
      const itemKey = generateItemKey(processedItem);
      
      // البحث عن عنصر موجود بنفس المفتاح
      const existingItemIndex = prev.findIndex(i => {
        try {
          const existingItemKey = generateItemKey(i);
          return existingItemKey === itemKey;
        } catch (error) {
          console.error('❌ خطأ في توليد المفتاح:', error);
          return false;
        }
      });

      if (existingItemIndex > -1) {
        // العنصر موجود - تحديث الكمية
        const updatedItems = [...prev];
        const existingItem = updatedItems[existingItemIndex];
        const newQuantity = existingItem.quantity + processedItem.quantity;
        
        updatedItems[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity
        };
        
        console.log(`✅ تم تحديث كمية العنصر "${existingItem.name}" إلى: ${newQuantity}`);
        return updatedItems;
      } else {
        // عنصر جديد - إضافته
        const newItem = {
          ...processedItem,
          key: itemKey, // استخدام المفتاح المحسوب
          addedAt: new Date().toISOString()
        };
        
        console.log(`✅ تم إضافة عنصر جديد إلى السلة: ${newItem.name}`);
        return [...prev, newItem];
      }
    });
  };

  // ✅ حذف عنصر من السلة
  const removeFromCart = (key) => {
    if (!key) {
      console.error('❌ لا يمكن حذف عنصر بدون مفتاح');
      return;
    }
    
    console.log(`🗑️ محاولة حذف عنصر من السلة: ${key}`);
    
    setCartItems(prev => {
      const filteredItems = prev.filter(item => {
        const itemKey = item.key || item.cartKey;
        return itemKey !== key;
      });
      
      console.log(`✅ تم حذف العنصر، السلة الآن تحتوي على ${filteredItems.length} عنصر`);
      return filteredItems;
    });
  };

  // ✅ تعديل الكمية
  const updateQuantity = (key, newQuantity) => {
    if (!key || newQuantity < 0) {
      console.error('❌ بيانات غير صحيحة لتحديث الكمية');
      return;
    }

    console.log(`🔢 تحديث كمية العنصر ${key} إلى: ${newQuantity}`);

    if (newQuantity === 0) {
      removeFromCart(key);
      return;
    }

    setCartItems(prev =>
      prev.map(item => {
        const itemKey = item.key || item.cartKey;
        if (itemKey === key) {
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  // ✅ زيادة الكمية بمقدار 1
  const incrementQuantity = (key) => {
    if (!key) {
      console.error('❌ لا يمكن زيادة كمية عنصر بدون مفتاح');
      return;
    }
    
    console.log(`➕ زيادة كمية العنصر: ${key}`);
    
    setCartItems(prev =>
      prev.map(item => {
        const itemKey = item.key || item.cartKey;
        if (itemKey === key) {
          const newQuantity = (item.quantity || 1) + 1;
          console.log(`✅ كمية العنصر ${item.name} أصبحت: ${newQuantity}`);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  // ✅ تقليل الكمية بمقدار 1
  const decrementQuantity = (key) => {
    if (!key) {
      console.error('❌ لا يمكن تقليل كمية عنصر بدون مفتاح');
      return;
    }
    
    console.log(`➖ تقليل كمية العنصر: ${key}`);
    
    setCartItems(prev => {
      const updatedItems = prev.map(item => {
        const itemKey = item.key || item.cartKey;
        if (itemKey === key) {
          const newQuantity = Math.max(0, (item.quantity || 1) - 1);
          
          if (newQuantity === 0) {
            console.log(`🗑️ سيتم حذف العنصر ${item.name} لأن الكمية أصبحت صفر`);
            return null;
          }
          
          console.log(`✅ كمية العنصر ${item.name} أصبحت: ${newQuantity}`);
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean);
      
      return updatedItems;
    });
  };

  // ✅ تفريغ السلة
  const clearCart = () => {
    console.log('🧹 تفريغ السلة بالكامل');
    setCartItems([]);
  };

  // ✅ استخدام useMemo للقيم المحسوبة لمنع إعادة الحساب
  const cartTotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      const itemPrice = Number(item.price) || 0;
      const itemQuantity = Number(item.quantity) || 1;
      
      const extrasPrice = (item.extras || []).reduce((extrasTotal, extra) => {
        return extrasTotal + (Number(extra.price) || 0) * (Number(extra.quantity) || 1);
      }, 0);
      
      const itemTotalPrice = (itemPrice + extrasPrice) * itemQuantity;
      return total + itemTotalPrice;
    }, 0);
  }, [cartItems]);

  const itemsCount = useMemo(() => {
    return cartItems.reduce((total, item) => total + (Number(item.quantity) || 1), 0);
  }, [cartItems]);

  const uniqueItemsCount = useMemo(() => {
    return cartItems.length;
  }, [cartItems]);

  const isEmpty = useMemo(() => {
    return cartItems.length === 0;
  }, [cartItems]);

  const hasItems = useMemo(() => {
    return cartItems.length > 0;
  }, [cartItems]);

  // ✅ الحصول على عنصر من السلة
  const getItem = (key) => {
    const item = cartItems.find(item => {
      const itemKey = item.key || item.cartKey;
      return itemKey === key;
    });
    
    console.log(`🔍 البحث عن عنصر بالمفتاح ${key}:`, item ? 'موجود' : 'غير موجود');
    return item;
  };

  // ✅ التحقق من وجود عنصر في السلة
  const isInCart = (key) => {
    const exists = cartItems.some(item => {
      const itemKey = item.key || item.cartKey;
      return itemKey === key;
    });
    
    console.log(`🔍 التحقق من وجود العنصر ${key}: ${exists ? 'موجود' : 'غير موجود'}`);
    return exists;
  };

  // ✅ تحديث إضافات عنصر
  const updateItemExtras = (key, newExtras) => {
    if (!key) {
      console.error('❌ لا يمكن تحديث إضافات عنصر بدون مفتاح');
      return;
    }
    
    console.log(`🔄 تحديث إضافات العنصر ${key}:`, newExtras);
    
    setCartItems(prev =>
      prev.map(item => {
        const itemKey = item.key || item.cartKey;
        if (itemKey === key) {
          return { 
            ...item, 
            extras: newExtras.map(extra => ({
              ...extra,
              price: Number(extra.price) || 0,
              quantity: Number(extra.quantity) || 1
            }))
          };
        }
        return item;
      })
    );
  };

  // ✅ الحصول على ملخص السلة
  const getCartSummary = () => {
    const summary = {
      totalPrice: cartTotal,
      totalItems: itemsCount,
      uniqueItems: uniqueItemsCount,
      items: cartItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: ((Number(item.price) || 0) + (item.extras || []).reduce((sum, extra) => sum + (Number(extra.price) || 0) * (Number(extra.quantity) || 1), 0)) * (Number(item.quantity) || 1)
      }))
    };
    
    console.log('📊 ملخص السلة:', summary);
    return summary;
  };

  // قيمة الـ Context - استخدام useMemo لمنع إعادة إنشاء الكائن
  const value = useMemo(() => ({
    // البيانات
    cartItems,
    loading: false,
    
    // الدوال الأساسية
    addToCart,
    removeFromCart,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    clearCart,
    
    // الدوال المساعدة
    getItem,
    isInCart,
    updateItemExtras,
    getCartSummary,
    
    // المعلومات المحسوبة (مخزنة مسبقاً)
    cartTotal,
    itemsCount,
    uniqueItemsCount,
    
    // حالات السلة (مخزنة مسبقاً)
    isEmpty,
    hasItems,
  }), [
    cartItems, 
    cartTotal, 
    itemsCount, 
    uniqueItemsCount, 
    isEmpty, 
    hasItems
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// ✅ Hook لاستخدام الـ Cart Context
export function useCart() {
  const context = useContext(CartContext);
  
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  
  return context;
}

// ✅ Hook مبسط للتحقق من وجود الـ Cart
export function useCartSafe() {
  const context = useContext(CartContext);
  return context || {
    cartItems: [],
    loading: false,
    addToCart: () => {},
    removeFromCart: () => {},
    clearCart: () => {},
    cartTotal: 0,
    itemsCount: 0,
    isEmpty: true,
    hasItems: false
  };
}

export default CartContext;