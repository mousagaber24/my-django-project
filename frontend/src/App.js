// App.js - الإصدار الكامل المُصحح
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Layout from "./components/Layout";
import Offers from "./pages/Offers";
import Eastern from "./pages/Eastern";
import Traditional from "./pages/Traditional";
import Western from "./pages/Western";
import Addons from "./pages/Addons";
import CartPage from "./pages/CartPage";
import Home from "./pages/Home";
import AdminMeals from './pages/AdminMeals';
import Register from './pages/Register';
import Login from './pages/Login';
import Activate from './pages/Activate';
import ProfilePage from './pages/ProfilePage';

// 🛡️ مكون لحماية المسارات - إصدار محسن
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();
  
  // ✅ التحقق من صلاحيات المسؤول بشكل صحيح
  const isUserAdmin = user && (user.is_admin || user.is_staff || user.is_superuser);
  
  console.log('🛡️ ProtectedRoute Check:', {
    user: user?.username,
    requireAdmin: requireAdmin,
    isUserAdmin: isUserAdmin,
    loading: loading
  });

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        background: 'transparent'
      }}>
        <div style={{ 
          width: '50px', 
          height: '50px', 
          border: '5px solid rgba(102, 126, 234, 0.3)', 
          borderTop: '5px solid #667eea', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite' 
        }}></div>
        <p style={{ marginTop: '20px', color: '#667eea', fontWeight: '600' }}>
          جاري التحقق من الصلاحيات...
        </p>
      </div>
    );
  }
  
  if (!user) {
    console.log('❌ ProtectedRoute: لا يوجد مستخدم، إعادة التوجيه إلى /login');
    return <Navigate to="/login" replace />;
  }
  
  if (requireAdmin && !isUserAdmin) {
    console.log('❌ ProtectedRoute: المستخدم ليس مسؤولاً', {
      username: user.username,
      is_admin: user.is_admin,
      is_staff: user.is_staff,
      is_superuser: user.is_superuser
    });
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '50px 20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        minHeight: '50vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <h2>❌ غير مصرح بالوصول</h2>
        <p>ليس لديك صلاحية للوصول إلى هذه الصفحة</p>
        <p style={{ fontSize: '14px', opacity: 0.8 }}>
          المستخدم: {user.username} - المسؤول: {isUserAdmin ? 'نعم' : 'لا'}
        </p>
        <button 
          onClick={() => window.history.back()}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: 'white',
            color: '#667eea',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          العودة للخلف
        </button>
      </div>
    );
  }
  
  console.log('✅ ProtectedRoute: تم التحقق بنجاح', {
    username: user.username,
    isUserAdmin: isUserAdmin,
    requireAdmin: requireAdmin
  });
  
  return children;
};

// 🛡️ مكون لإعادة التوجيه إذا كان المستخدم مسجلاً بالفعل
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh' 
      }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid rgba(102, 126, 234, 0.3)', 
          borderTop: '4px solid #667eea', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite' 
        }}></div>
      </div>
    );
  }
  
  if (user) {
    console.log('🔄 PublicRoute: المستخدم مسجل بالفعل، إعادة التوجيه إلى /');
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* 🏠 المسارات العامة */}
            <Route path="/" element={<Home />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/eastern" element={<Eastern />} />
            <Route path="/traditional" element={<Traditional />} />
            <Route path="/western" element={<Western />} />
            <Route path="/addons" element={<Addons />} />
            <Route path="/cart" element={<CartPage />} />
            
            {/* 👤 مسار البروفايل (محمي) */}
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } 
            />
            
            {/* 🔐 مسارات المصادقة (عامة للمستخدمين غير المسجلين) */}
            <Route 
              path="/register" 
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              } 
            />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route path="/activate" element={<Activate />} />
            
            {/* 🛡️ مسارات الإدارة (محمية - للمسؤولين فقط) */}
            <Route 
              path="/admin-meals" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminMeals />
                </ProtectedRoute>
              } 
            />
            
            {/* 🔀 إعادة التوجيه للمسارات غير الموجودة */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

// إضافة أنيميشن الـ spinner
const spinnerStyle = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = spinnerStyle;
  document.head.appendChild(styleElement);
}

export default App;