'use client';

import React, { useEffect, useState, useCallback } from 'react';
import API from '../api';
import { useCart } from '../cartContext';

export default function AddonsPage() {
  const { addToCart } = useCart();
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('addons/')
      .then((res) => {
        if (Array.isArray(res.data)) setAddons(res.data);
        else if (res.data.results) setAddons(res.data.results);
        else setAddons([]);
      })
      .catch((err) => console.error('خطأ أثناء تحميل الإضافات:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = useCallback(
    (addon) => addToCart({ 
      ...addon, 
      quantity: 1, 
      cartKey: `addon-${addon.id}`,
      price: addon.price || 0
    }),
    [addToCart]
  );

  if (loading)
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>جاري تحميل الإضافات...</p>
      </div>
    );

  if (addons.length === 0)
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIllustration}>🧂</div>
        <h2 style={styles.emptyTitle}>لا توجد إضافات حالياً</h2>
        <p style={styles.emptyText}>سيتم إضافة المزيد من الإضافات قريباً</p>
        <a href="/" style={styles.backButton}>← العودة للقائمة الرئيسية</a>
      </div>
    );

  return (
    <main style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>🧂 الإضافات</h1>
          <p style={styles.subtitle}>أضف لمستك الخاصة لوجبتك مع خياراتنا المميزة</p>
        </div>
      </div>

      <div style={styles.container}>
        <div style={styles.grid}>
          {addons.map((addon) => (
            <div
              key={addon.id}
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
              }}
            >
              <div style={styles.iconContainer}>
                <div style={styles.addonIcon}>
                  <span style={styles.icon}>🧂</span>
                </div>
              </div>
              
              <div style={styles.cardContent}>
                <h2 style={styles.cardTitle}>{addon.name}</h2>
                
                {addon.description && (
                  <div style={styles.description}>
                    <p style={styles.descriptionText}>{addon.description}</p>
                  </div>
                )}

                <div style={styles.cardFooter}>
                  <div style={styles.price}>{addon.price || 0} ج.م</div>
                  <button
                    onClick={() => handleAddToCart(addon)}
                    style={styles.addButton}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #059669, #d84315)';
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #10b981, #FF5722)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={styles.cartIcon}>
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

// الأنماط المحسنة للإضافات
const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    paddingTop: '80px',
  },
  header: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
    padding: '40px 0',
    boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    textAlign: 'center',
  },
  title: {
    margin: 0,
    fontSize: '2.5rem',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #10b981, #047857)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '10px',
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#666',
    margin: 0,
    fontWeight: '500',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '30px',
    alignItems: 'start',
  },
  card: {
    background: 'white',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    position: 'relative',
  },
  iconContainer: {
    position: 'relative',
    height: '120px',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addonIcon: {
    width: '80px',
    height: '80px',
    background: 'rgba(255, 255, 255, 0.9)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
  },
  icon: {
    fontSize: '2.5rem',
  },
  cardContent: {
    padding: '25px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '15px',
  },
  cardTitle: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#2d3748',
    textAlign: 'center',
  },
  description: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
  },
  descriptionText: {
    margin: 0,
    fontSize: '1rem',
    color: '#718096',
    textAlign: 'center',
    lineHeight: '1.6',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: '15px',
    borderTop: '2px solid #f7fafc',
  },
  price: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#059669',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #10b981, #FF5722)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
  },
  cartIcon: {
    flexShrink: 0,
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '20px',
    background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #10b981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    fontSize: '1.2rem',
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    textAlign: 'center',
    background: 'white',
    padding: '60px 40px',
    borderRadius: '20px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    maxWidth: '500px',
    margin: '50px auto',
  },
  emptyIllustration: {
    fontSize: '80px',
    marginBottom: '20px',
  },
  emptyTitle: {
    fontSize: '1.8rem',
    fontWeight: '600',
    color: '#2d3748',
    margin: '0 0 10px 0',
  },
  emptyText: {
    color: '#718096',
    fontSize: '1.1rem',
    margin: '0 0 30px 0',
  },
  backButton: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, #10b981, #047857)',
    color: 'white',
    padding: '12px 30px',
    borderRadius: '25px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
  },
};

// تأثيرات hover إضافية
Object.assign(styles.card, {
  ':hover .addonIcon': {
    transform: 'scale(1.1)',
    transition: 'transform 0.3s ease',
  }
});

Object.assign(styles.backButton, {
  ':hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 20px rgba(16, 185, 129, 0.4)',
  }
});

// إضافة animation للspinner
const spinnerStyle = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// إضافة الـ styles إلى head
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = spinnerStyle;
  document.head.appendChild(styleElement);
}