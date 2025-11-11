import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../cartContext';
import { AuthContext } from '../AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { cartItems = [] } = useCart();
  const totalItems = cartItems.reduce((acc, item) => acc + (item.quantity || 0), 0);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [allMeals, setAllMeals] = useState([]);
  const [searchTimestamp, setSearchTimestamp] = useState(Date.now());

  // جلب جميع الوجبات عند تحميل المكون + تحديث تلقائي
  useEffect(() => {
    const fetchAllMeals = async () => {
      try {
        console.log('🔄 جلب البيانات للتحديث...');
        const response = await fetch(`http://127.0.0.1:8000/api/menu/meals/?t=${searchTimestamp}`);
        const data = await response.json();
        
        if (Array.isArray(data.results)) {
          setAllMeals(data.results);
        } else if (Array.isArray(data)) {
          setAllMeals(data);
        }
        console.log('✅ تم تحديث بيانات الوجبات:', data.length || data.results?.length);
      } catch (error) {
        console.error('❌ Error fetching meals for search:', error);
      }
    };

    fetchAllMeals();

    // تحديث البيانات كل 30 ثانية
    const interval = setInterval(() => {
      setSearchTimestamp(Date.now());
    }, 30000);

    return () => clearInterval(interval);
  }, [searchTimestamp]);

  // البحث في الوجبات
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const filtered = allMeals.filter(meal => 
      meal.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setSearchResults(filtered.slice(0, 5));
    setShowSearchResults(true);
  }, [searchQuery, allMeals]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSearchResults(false);
      setSearchQuery('');
    }
  };

  const handleSearchItemClick = (meal) => {
    if (meal.category === 'eastern') {
      navigate('/eastern');
    } else if (meal.category === 'western') {
      navigate('/western');
    } else if (meal.category === 'addons') {
      navigate('/addons');
    } else {
      navigate('/offers');
    }
    setShowSearchResults(false);
    setSearchQuery('');
  };

  // تحديث فوري للبحث عند إضافة وجبات جديدة
  const refreshSearchData = () => {
    setSearchTimestamp(Date.now());
    console.log('🔄 تحديث فوري لبيانات البحث');
  };

  const handleScroll = () => {
    setScrolled(window.scrollY > 50);
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const menuItems = [
    { to: '/offers', label: 'العروض', icon: '🎯', color: '#FF6B6B', desc: 'عروض مميزة' },
    { to: '/eastern', label: 'الشرقي', icon: '🍗', color: '#4ECDC4', desc: 'مأكولات شرقية' },
    { to: '/western', label: 'الغربي', icon: '🍕', color: '#FFA07A', desc: 'مأكولات غربية' },
    { to: '/addons', label: 'الإضافات', icon: '🧂', color: '#98D8C8', desc: 'إضافات لذيذة' },
  ];

  const isActiveLink = (path) => location.pathname === path;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const getFirstLetter = () => {
    if (!user) return 'م';
    const name = user.name || user.username || user.email || '';
    return name.charAt(0).toUpperCase() || 'م';
  };

  const getDisplayName = () => {
    if (!user) return 'مستخدم';
    return user.name || user.username || user.email?.split('@')[0] || 'مستخدم';
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        {/* اللوجو */}
        <div className="logo-container">
          <button
            className="mobile-menu-btn"
            onClick={toggleMobileMenu}
          >
            ☰
          </button>

          <div className="logo-box">
            <img 
              src="/logo.png" 
              alt="Dummy Dough Logo" 
              className="logo-image"
            />
            <div className="logo-divider"></div>
            <div className="logo-text">
              <div className="logo-title">Dummy Dough</div>
              <div className="logo-subtitle">المذاق الأصيل</div>
            </div>
          </div>
        </div>

        {/* القوائم */}
        <div className="menu-container">
          <Link
            to="/"
            className={`nav-link ${isActiveLink('/') ? 'active' : ''}`}
          >
            <span>🏠</span>
            الرئيسية
          </Link>

          <div className="menu-items">
            {menuItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`menu-item ${isActiveLink(item.to) ? 'active' : ''}`}
                style={{
                  background: isActiveLink(item.to) ? 
                    `linear-gradient(135deg, ${item.color} 0%, ${item.color}99 100%)` : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (!isActiveLink(item.to)) {
                    e.currentTarget.style.background = `linear-gradient(135deg, ${item.color} 0%, ${item.color}99 100%)`;
                    e.currentTarget.style.boxShadow = `0 8px 25px ${item.color}40`;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActiveLink(item.to)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* البحث */}
        <div className="search-container">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder="ابحث عن وجبة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              onFocus={() => {
                setShowSearchResults(true);
                refreshSearchData();
              }}
              onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
            />
            <button type="submit" className="search-button">
              🔍
            </button>
          </form>

          {showSearchResults && searchResults.length > 0 && (
            <div className="search-results">
              <div className="search-results-header">
                <span>نتائج البحث ({searchResults.length})</span>
                <button onClick={refreshSearchData} className="refresh-button">
                  تحديث
                </button>
              </div>
              {searchResults.map((meal, index) => (
                <div
                  key={meal.id}
                  onClick={() => handleSearchItemClick(meal)}
                  className="search-result-item"
                >
                  <div className="search-result-icon">
                    {meal.category === 'eastern' ? '🍗' : 
                     meal.category === 'western' ? '🍕' : 
                     meal.category === 'addons' ? '🧂' : '🎯'}
                  </div>
                  <div className="search-result-info">
                    <div className="search-result-name">{meal.name}</div>
                    <div className="search-result-category">
                      {meal.category === 'eastern' ? 'شرقي' : 
                       meal.category === 'western' ? 'غربي' : 
                       meal.category === 'addons' ? 'إضافة' : 'عرض'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* السلة */}
        <div className="cart-container">
          <Link to="/cart" className="cart-link">
            <span>🛒</span>
            السلة
            {totalItems > 0 && (
              <span className="cart-badge">{totalItems}</span>
            )}
          </Link>
        </div>

        {/* المستخدم */}
        <div className="user-container">
          {user ? (
            <>
              <Link
                to="/profile"
                className={`profile-link ${isActiveLink('/profile') ? 'active' : ''}`}
              >
                <span>👤</span>
                البروفايل
              </Link>

              {user.is_admin && (
                <Link to="/admin-meals" className="admin-link">
                  <span>👑</span>
                  الإدارة
                </Link>
              )}

              <div className="user-info">
                <div className="user-avatar">
                  {getFirstLetter()}
                </div>
                <div className="user-details">
                  <div className="user-name">{getDisplayName()}</div>
                  <div className="user-role">
                    {user.is_admin ? 'مدير النظام' : 'مستخدم'}
                  </div>
                </div>
                <button onClick={handleLogout} className="logout-button">
                  تسجيل الخروج
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className="login-link">
              <span>🔐</span>
              تسجيل الدخول
            </Link>
          )}
        </div>

        {/* زر القائمة للشاشات الصغيرة */}
        <div style={{ display: 'none' }}>
          <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
            ☰
          </button>
        </div>
      </nav>

      {/* القائمة المتنقلة */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay">
          <button
            onClick={toggleMobileMenu}
            className="mobile-close-btn"
          >
            ✕
          </button>

          {/* شريط البحث في الموبايل */}
          <div className="mobile-search-container">
            <form onSubmit={handleSearchSubmit} className="search-form">
              <input
                type="text"
                placeholder="ابحث عن وجبة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mobile-search-input"
              />
              <button type="submit" className="mobile-search-button">
                🔍
              </button>
            </form>
          </div>

          {/* عناصر القائمة المتنقلة */}
          <Link
            to="/"
            onClick={toggleMobileMenu}
            className={`nav-link ${isActiveLink('/') ? 'active' : ''}`}
            style={{ marginBottom: '8px' }}
          >
            <span>🏠</span>
            الرئيسية
          </Link>

          {menuItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={toggleMobileMenu}
              className={`menu-item ${isActiveLink(item.to) ? 'active' : ''}`}
              style={{
                background: isActiveLink(item.to) ? 
                  `linear-gradient(135deg, ${item.color} 0%, ${item.color}99 100%)` : 'transparent',
                marginBottom: '8px',
                padding: '16px 20px',
                fontSize: '16px'
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              <div>
                <div>{item.label}</div>
                <div style={{ fontSize: '12px', color: '#718096', fontWeight: '400' }}>
                  {item.desc}
                </div>
              </div>
            </Link>
          ))}

          {/* السلة في الموبايل */}
          <Link
            to="/cart"
            onClick={toggleMobileMenu}
            className="cart-link"
            style={{ 
              marginBottom: '8px',
              padding: '16px 20px',
              fontSize: '16px',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '20px' }}>🛒</span>
              السلة
            </div>
            {totalItems > 0 && (
              <span
                style={{
                  backgroundColor: '#FF4500',
                  color: '#FFFFFF',
                  borderRadius: '50%',
                  padding: '4px 8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  minWidth: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {totalItems}
              </span>
            )}
          </Link>

          {/* البروفايل في الموبايل */}
          {user && (
            <Link
              to="/profile"
              onClick={toggleMobileMenu}
              className={`profile-link ${isActiveLink('/profile') ? 'active' : ''}`}
              style={{ 
                marginBottom: '8px',
                padding: '16px 20px',
                fontSize: '16px'
              }}
            >
              <span style={{ fontSize: '20px' }}>👤</span>
              البروفايل
            </Link>
          )}

          {/* الإدارة في الموبايل */}
          {user?.is_admin && (
            <Link
              to="/admin-meals"
              onClick={toggleMobileMenu}
              className="admin-link"
              style={{ 
                marginBottom: '8px',
                padding: '16px 20px',
                fontSize: '16px'
              }}
            >
              <span style={{ fontSize: '20px' }}>👑</span>
              الإدارة
            </Link>
          )}

          {/* معلومات المستخدم في الموبايل */}
          {user ? (
            <div className="user-info" style={{ 
              marginBottom: '8px',
              padding: '16px 20px',
              flexDirection: 'column',
              alignItems: 'flex-start'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', width: '100%' }}>
                <div className="user-avatar" style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                  {getFirstLetter()}
                </div>
                <div className="user-details" style={{ flex: 1 }}>
                  <div className="user-name" style={{ fontSize: '14px' }}>{getDisplayName()}</div>
                  <div className="user-role" style={{ fontSize: '12px' }}>
                    {user.is_admin ? 'مدير النظام' : 'مستخدم'}
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="logout-button"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px'
                }}
              >
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={toggleMobileMenu}
              className="login-link"
              style={{ 
                marginBottom: '8px',
                padding: '16px 20px',
                fontSize: '16px'
              }}
            >
              <span style={{ fontSize: '20px' }}>🔐</span>
              تسجيل الدخول
            </Link>
          )}
        </div>
      )}

      {/* Spacer */}
      <div style={{ height: '75px' }}></div>
    </>
  );
}