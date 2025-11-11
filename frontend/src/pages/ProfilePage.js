// ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import EditProfileModal from './EditProfileModal';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, api, updateUser, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [stats, setStats] = useState({
    total_orders: 0,
    total_spent: 0
  });

  // ✅ دالة ذكية للتحقق من الـ APIs
  const testAPIEndpoint = async (endpoint) => {
    try {
      console.log(`🔍 اختيار endpoint: ${endpoint}`);
      const response = await api.get(endpoint);
      
      // تحقق من شكل البيانات المرتجعة
      if (response.data && (response.data.orders !== undefined || response.data.success !== undefined)) {
        console.log(`✅ endpoint شغال: ${endpoint}`, response.data);
        return response;
      } else {
        console.log(`⚠️ endpoint بيرجع بيانات مختلفة: ${endpoint}`, response.data);
        return null;
      }
    } catch (error) {
      console.log(`❌ endpoint مش شغال: ${endpoint}`, error.response?.status || error.message);
      return null;
    }
  };

  // ✅ دالة محسنة لحساب الإحصائيات
  const calculateStatsFromOrders = (orders) => {
    console.log('🧮 بدء حساب الإحصائيات من الطلبات...');
    
    const total_orders = orders.length;
    
    // جمع الأسعار مع التحقق من صحة البيانات
    const total_spent = orders.reduce((sum, order) => {
      let orderPrice = 0;
      
      // تحقق من وجود total_price وكونه رقم صحيح
      if (order.total_price !== undefined && order.total_price !== null) {
        orderPrice = Number(order.total_price);
        
        // إذا كان الناتج NaN، استخدم 0
        if (isNaN(orderPrice)) {
          console.warn(`⚠️ سعر غير صالح للطلب ${order.order_number}:`, order.total_price);
          orderPrice = 0;
        }
      }
      
      console.log(`💰 ${order.order_number}: ${orderPrice} ج.م`);
      return sum + orderPrice;
    }, 0);

    const newStats = {
      total_orders,
      total_spent: Math.round(total_spent * 100) / 100 // تقريب لرقمين عشريين
    };

    setStats(newStats);
    
    console.log('✅ الإحصائيات المحسوبة:', newStats);
    console.log('📋 تفاصيل الطلبات:', orders.map(order => ({
      order_number: order.order_number,
      total_price: order.total_price,
      status: order.status
    })));
  };

  // ✅ جلب طلبات المستخدم (محسنة)
  const fetchUserOrders = async () => {
    if (!isAuthenticated) {
      console.log('🔑 غير مسجل دخول');
      setUserOrders([]);
      setOrdersLoading(false);
      return;
    }
    
    try {
      setOrdersLoading(true);
      console.log('🔄 بدء جلب الطلبات...');

      // قائمة الـ endpoints المحتملة
      const orderEndpoints = [
        '/api/orders/my-orders/',
        '/api/orders/user-orders/',
        '/api/orders/',
        '/orders/my-orders/',
        '/orders/user-orders/',
        '/orders/'
      ];

      let ordersData = null;
      
      // جرب كل endpoint
      for (const endpoint of orderEndpoints) {
        const result = await testAPIEndpoint(endpoint);
        if (result) {
          ordersData = result.data;
          break;
        }
      }

      if (ordersData) {
        // معالجة البيانات المختلفة
        const orders = ordersData.orders || ordersData.data || ordersData;
        if (Array.isArray(orders)) {
          setUserOrders(orders);
          console.log(`✅ تم جلب ${orders.length} طلب من السيرفر`);
          
          // حساب الإحصائيات ديناميكياً من الطلبات
          calculateStatsFromOrders(orders);
        } else {
          throw new Error('البيانات مش على شكل مصفوفة');
        }
      } else {
        // كل الـ endpoints فشلت
        console.log('❌ فشل جلب الطلبات من السيرفر');
        setUserOrders([]);
        setStats({ total_orders: 0, total_spent: 0 });
      }
      
    } catch (error) {
      console.error('❌ خطأ في جلب الطلبات:', error.message);
      setUserOrders([]);
      setStats({ total_orders: 0, total_spent: 0 });
    } finally {
      setOrdersLoading(false);
    }
  };

  // ✅ جلب إحصائيات المستخدم من السيرفر (إذا موجودة)
  const fetchUserStats = async () => {
    if (!isAuthenticated) {
      return;
    }
    
    try {
      console.log('📊 بدء جلب الإحصائيات...');

      // قائمة الـ endpoints المحتملة للإحصائيات
      const statsEndpoints = [
        '/api/auth/profile/stats/',
        '/api/user/stats/',
        '/api/orders/stats/',
        '/auth/profile/stats/',
        '/user/stats/',
        '/orders/stats/'
      ];

      let statsData = null;
      
      // جرب كل endpoint
      for (const endpoint of statsEndpoints) {
        const result = await testAPIEndpoint(endpoint);
        if (result) {
          statsData = result.data;
          break;
        }
      }

      if (statsData) {
        // معالجة البيانات المختلفة
        const serverStats = statsData.stats || statsData.data || statsData;
        setStats({
          total_orders: serverStats.total_orders || serverStats.total_orders_count || 0,
          total_spent: serverStats.total_spent || serverStats.total_amount || 0
        });
        console.log('✅ تم جلب الإحصائيات من السيرفر');
      } else {
        console.log('🔄 استخدام الإحصائيات المحسوبة من الطلبات');
        // الإحصائيات بتكون محسوبة تلقائياً من fetchUserOrders
      }
      
    } catch (error) {
      console.error('❌ خطأ في جلب الإحصائيات:', error.message);
      // الإحصائيات بتكون محسوبة تلقائياً من fetchUserOrders
    }
  };

  // ✅ تحميل البيانات عند فتح الصفحة
  useEffect(() => {
    console.log('🎯 تحميل صفحة البروفايل...');
    console.log('👤 حالة المستخدم:', { 
      isAuthenticated, 
      user: user ? `موجود (${user.username})` : 'مش موجود' 
    });
    
    const loadData = async () => {
      if (isAuthenticated && user) {
        await fetchUserOrders(); // هذه بتكون تحسب الإحصائيات تلقائياً
        await fetchUserStats(); // جرب تجيب إحصائيات من السيرفر إذا موجودة
      } else {
        setUserOrders([]);
        setStats({ total_orders: 0, total_spent: 0 });
        setOrdersLoading(false);
      }
    };

    loadData();
  }, [isAuthenticated, user]);

  // ✅ تحديث البيانات بعد التعديل
  const handleProfileUpdate = (updatedUser) => {
    updateUser(updatedUser);
    setShowEditModal(false);
    // إعادة تحميل البيانات بعد التحديث
    fetchUserOrders();
  };

  // ✅ دالة تنسيق التاريخ
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'تاريخ غير معروف';
    }
  };

  // ✅ دالة الحصول على لون الحالة
  const getStatusColor = (status) => {
    const colors = {
      pending: '#F59E0B',
      confirmed: '#3B82F6',
      preparing: '#8B5CF6',
      ready: '#10B981',
      delivered: '#059669',
      cancelled: '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  // ✅ دالة الحصول على نص الحالة
  const getStatusText = (status) => {
    const statusMap = {
      pending: '⏳ قيد الانتظار',
      confirmed: '✅ تم التأكيد',
      preparing: '👨‍🍳 قيد التحضير',
      ready: '📦 جاهز للتسليم',
      delivered: '🎉 تم التسليم',
      cancelled: '❌ ملغي'
    };
    return statusMap[status] || status;
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-not-authenticated">
        <div className="profile-auth-message">
          <div className="profile-auth-icon">🔐</div>
          <h2>يرجى تسجيل الدخول</h2>
          <p>يجب عليك تسجيل الدخول لعرض صفحة الملف الشخصي</p>
          <div className="profile-auth-buttons">
            <a href="/login" className="profile-login-link">تسجيل الدخول</a>
            <a href="/register" className="profile-register-link">إنشاء حساب</a>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-loading-container">
        <div className="profile-spinner"></div>
        <p>جاري تحميل البيانات...</p>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* الهيدر */}
      <div className="profile-header">
        <div className="profile-header-content">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {user.profile_image ? (
                <>
                  <img 
                    src={user.profile_image} 
                    alt="صورة البروفايل" 
                    className="profile-avatar-image"
                    onError={(e) => {
                      // إخفاء الصورة وإظهار البديل إذا فشل التحميل
                      e.target.style.display = 'none';
                      const fallback = e.target.nextSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  {/* الصورة الاستاتيكية مخفية إذا الصورة موجودة */}
                  <div 
                    className="profile-avatar-fallback"
                    style={{ display: 'none' }}
                  >
                    {user.first_name ? user.first_name.charAt(0) : user.username.charAt(0)}
                  </div>
                </>
              ) : (
                // إذا مفيش صورة، ظهر البديل فقط
                <div className="profile-avatar-fallback">
                  {user.first_name ? user.first_name.charAt(0) : user.username.charAt(0)}
                </div>
              )}
            </div>
            <button 
              className="profile-edit-btn"
              onClick={() => setShowEditModal(true)}
            >
              ✏️ تعديل الملف
            </button>
          </div>
          
          <div className="profile-info">
            <h1 className="profile-user-name">
              {user.first_name && user.last_name 
                ? `${user.first_name} ${user.last_name}`
                : user.username}
            </h1>
            <p className="profile-user-email">📧 {user.email}</p>
            {user.phone && <p className="profile-user-phone">📞 {user.phone}</p>}
            <p className="profile-user-since">
              📅 عضو منذ {user.date_joined ? new Date(user.date_joined).toLocaleDateString('ar-EG') : 'مؤخراً'}
            </p>
            
            <div className="profile-stats-grid">
              <div className="profile-stat-item">
                <div className="profile-stat-number">{stats.total_orders || 0}</div>
                <div className="profile-stat-label">عدد الطلبات</div>
              </div>
              <div className="profile-stat-item">
                <div className="profile-stat-number">{stats.total_spent || 0} ج.م</div>
                <div className="profile-stat-label">إجمالي الإنفاق</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* التبويبات */}
      <div className="profile-tabs-container">
        <div className="profile-tabs">
          <button 
            className={`profile-tab ${activeTab === 'profile' ? 'profile-tab-active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 المعلومات الشخصية
          </button>
          <button 
            className={`profile-tab ${activeTab === 'orders' ? 'profile-tab-active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            🛒 طلباتي ({userOrders.length})
          </button>
          <button 
            className={`profile-tab ${activeTab === 'activity' ? 'profile-tab-active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            📊 النشاط
          </button>
        </div>
      </div>

      {/* محتوى التبويبات */}
      <div className="profile-tab-content">
        {activeTab === 'profile' && (
          <div className="profile-tab-profile">
            <div className="profile-info-card">
              <h3 className="profile-card-title">📋 المعلومات الأساسية</h3>
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <label className="profile-info-label">👤 اسم المستخدم:</label>
                  <span className="profile-info-value">{user.username}</span>
                </div>
                <div className="profile-info-item">
                  <label className="profile-info-label">🏷️ الاسم الأول:</label>
                  <span className="profile-info-value">{user.first_name || 'غير محدد'}</span>
                </div>
                <div className="profile-info-item">
                  <label className="profile-info-label">🏷️ الاسم الأخير:</label>
                  <span className="profile-info-value">{user.last_name || 'غير محدد'}</span>
                </div>
                <div className="profile-info-item">
                  <label className="profile-info-label">📧 البريد الإلكتروني:</label>
                  <span className="profile-info-value">{user.email || 'غير محدد'}</span>
                </div>
                <div className="profile-info-item">
                  <label className="profile-info-label">📞 رقم الهاتف:</label>
                  <span className="profile-info-value">{user.phone || 'غير محدد'}</span>
                </div>
                <div className="profile-info-item">
                  <label className="profile-info-label">📅 تاريخ الانضمام:</label>
                  <span className="profile-info-value">
                    {user.date_joined ? new Date(user.date_joined).toLocaleDateString('ar-EG', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'غير معروف'}
                  </span>
                </div>
              </div>
            </div>

            {user.address && (
              <div className="profile-info-card">
                <h3 className="profile-card-title">📍 معلومات العنوان</h3>
                <div className="profile-info-item">
                  <label className="profile-info-label">🏠 العنوان:</label>
                  <span className="profile-info-value">{user.address}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="profile-tab-orders">
            {ordersLoading ? (
              <div className="profile-loading-state">
                <div className="profile-spinner"></div>
                <p>جاري تحميل الطلبات...</p>
              </div>
            ) : userOrders.length === 0 ? (
              <div className="profile-empty-state">
                <div className="profile-empty-illustration">🛒</div>
                <h3>لا توجد طلبات</h3>
                <p>لم تقم بأي طلبات حتى الآن</p>
                <a href="/" className="profile-shop-link">🚀 ابدأ التسوق</a>
              </div>
            ) : (
              <div className="profile-orders-list">
                {userOrders.map((order) => (
                  <div key={order.id} className="profile-order-card">
                    <div className="profile-order-header">
                      <div className="profile-order-number">
                        🛍️ طلب #{order.order_number}
                      </div>
                      <div 
                        className="profile-order-status"
                        style={{ backgroundColor: getStatusColor(order.status) }}
                      >
                        {getStatusText(order.status)}
                      </div>
                    </div>
                    
                    <div className="profile-order-details">
                      <div className="profile-order-info">
                        <div className="profile-order-item">
                          <span>📅 التاريخ:</span>
                          <span>{formatDate(order.created_at)}</span>
                        </div>
                        <div className="profile-order-item">
                          <span>📦 عدد العناصر:</span>
                          <span>{order.items_count || order.items?.length || 0}</span>
                        </div>
                        <div className="profile-order-item">
                          <span>💰 المجموع:</span>
                          <span className="profile-order-total">{order.total_price} ج.م</span>
                        </div>
                        <div className="profile-order-item">
                          <span>💳 طريقة الدفع:</span>
                          <span>{order.payment_method_display || 'كاش'}</span>
                        </div>
                      </div>
                    </div>

                    {/* عناصر الطلب المصغرة */}
                    {order.items && order.items.length > 0 && (
                      <div className="profile-order-items-preview">
                        <div className="profile-preview-title">🛒 العناصر:</div>
                        {order.items.slice(0, 3).map((item, index) => (
                          <div key={index} className="profile-preview-item">
                            <span className="profile-item-name">
                              {item.name} {item.portionLabel ? `(${item.portionLabel})` : ''}
                            </span>
                            <span className="profile-item-quantity">×{item.quantity}</span>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <div className="profile-more-items">
                            ➕ {order.items.length - 3} عناصر أخرى
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="profile-tab-activity">
            <div className="profile-stats-cards">
              <div className="profile-stat-card">
                <div className="profile-stat-icon">📈</div>
                <div className="profile-stat-content">
                  <div className="profile-stat-number">{stats.total_orders || 0}</div>
                  <div className="profile-stat-title">إجمالي الطلبات</div>
                </div>
              </div>
              
              <div className="profile-stat-card">
                <div className="profile-stat-icon">💰</div>
                <div className="profile-stat-content">
                  <div className="profile-stat-number">{stats.total_spent || 0} ج.م</div>
                  <div className="profile-stat-title">إجمالي الإنفاق</div>
                </div>
              </div>
            </div>

            <div className="profile-activity-info">
              <h3>📊 إحصائيات النشاط</h3>
              <p>هنا يمكنك متابعة نشاطك وإحصائيات طلباتك في النظام</p>
              
              {userOrders.length > 0 ? (
                <div className="profile-recent-activity">
                  <h4>🕒 أحدث الطلبات</h4>
                  {userOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="profile-activity-item">
                      <div className="profile-activity-icon">
                        {order.status === 'delivered' ? '✅' : 
                         order.status === 'preparing' ? '👨‍🍳' : '⏳'}
                      </div>
                      <div className="profile-activity-details">
                        <div className="profile-activity-title">
                          طلب #{order.order_number}
                        </div>
                        <div className="profile-activity-date">
                          {formatDate(order.created_at)}
                        </div>
                      </div>
                      <div className="profile-activity-amount">
                        {order.total_price} ج.م
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="profile-no-activity">
                  <div className="profile-no-activity-icon">📊</div>
                  <p>لا توجد نشاطات حتى الآن</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* مودال تعديل الملف الشخصي */}
      {showEditModal && (
        <EditProfileModal
          show={showEditModal}
          onClose={() => setShowEditModal(false)}
          user={user}
          api={api}
          onUpdate={handleProfileUpdate}
          currentProfileImage={user.profile_image}
        />
      )}

      {/* رسالة في الأسفل */}
      <div className="profile-footer-note">
        <p>💡 <strong>ملاحظة:</strong> {userOrders.length > 0 
          ? `يتم عرض ${userOrders.length} طلب من سجل طلباتك` 
          : 'لا توجد طلبات حالياً'}</p>
      </div>
    </div>
  );
};

export default ProfilePage;