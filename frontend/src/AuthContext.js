import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);

  // ✅ إنشاء instance من axios للاستخدام العام
  const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    timeout: 10000,
  });

  // ✅ إضافة interceptor للتعامل مع التوكن
  api.interceptors.request.use(
    (config) => {
      const currentToken = token || localStorage.getItem('token');
      if (currentToken) {
        config.headers.Authorization = `Bearer ${currentToken}`;
        console.log('🔐 إضافة التوكن إلى الطلب:', config.url);
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // ✅ إضافة interceptor للتعامل مع الأخطاء
  api.interceptors.response.use(
    (response) => {
      return response;
    },
    async (error) => {
      if (error.response?.status === 401) {
        console.log('⚠️ خطأ 401 - التوكن منتهي الصلاحية');
        const newToken = await handleTokenExpiry();
        if (newToken) {
          // إعادة المحاولة بالتوكن الجديد
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return api.request(error.config);
        }
      }
      return Promise.reject(error);
    }
  );

  // ✅ معالجة انتهاء صلاحية التوكن
  const handleTokenExpiry = async () => {
    const refreshToken = localStorage.getItem('refresh');
    if (refreshToken) {
      try {
        console.log('🔄 محاولة تجديد التوكن...');
        const refreshResponse = await axios.post('http://127.0.0.1:8000/api/auth/token/refresh/', {
          refresh: refreshToken
        });
        
        if (refreshResponse.data.access) {
          const newToken = refreshResponse.data.access;
          setToken(newToken);
          localStorage.setItem('token', newToken);
          console.log('✅ تم تجديد التوكن بنجاح');
          return newToken;
        }
      } catch (refreshError) {
        console.error('❌ فشل تجديد التوكن:', refreshError);
        logout();
      }
    } else {
      logout();
    }
    return null;
  };

  // ✅ دالة تسجيل الدخول المحسنة
  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 محاولة تسجيل الدخول...', { username });

      const response = await api.post('/auth/login/', {
        username: username.trim(),
        password: password
      });

      console.log('✅ استجابة تسجيل الدخول:', response.data);

      if (response.data.success) {
        const userData = response.data.user;
        const userToken = response.data.token?.access || response.data.token;

        if (!userToken) {
          throw new Error('لم يتم استلام رمز الدخول من السيرفر');
        }

        // ✅ إصلاح: إضافة timestamp لصورة البروفايل
        if (userData.profile_image) {
          userData.profile_image = `${userData.profile_image}?t=${new Date().getTime()}`;
        }

        // حفظ في state
        setUser(userData);
        setToken(userToken);
        
        // حفظ في localStorage
        localStorage.setItem('token', userToken);
        localStorage.setItem('user', JSON.stringify(userData));
        
        if (response.data.token?.refresh) {
          localStorage.setItem('refresh', response.data.token.refresh);
        }

        console.log('✅ تم تسجيل الدخول بنجاح:', userData.username);
        return { success: true, user: userData, token: userToken };
      } else {
        throw new Error(response.data.error || 'فشل في تسجيل الدخول');
      }

    } catch (error) {
      console.error('❌ خطأ في تسجيل الدخول:', error);
      
      let errorMessage = 'حدث خطأ أثناء تسجيل الدخول';
      
      if (error.response) {
        // الخطأ من السيرفر
        const serverError = error.response.data;
        if (serverError.detail) {
          errorMessage = serverError.detail;
        } else if (serverError.error) {
          errorMessage = serverError.error;
        } else if (serverError.message) {
          errorMessage = serverError.message;
        } else if (serverError.non_field_errors) {
          errorMessage = serverError.non_field_errors[0];
        } else if (error.response.status === 401) {
          errorMessage = 'اسم المستخدم أو كلمة المرور غير صحيحة';
        } else if (error.response.status === 400) {
          errorMessage = 'بيانات الدخول غير صحيحة';
        }
      } else if (error.request) {
        // لم يتم استلام رد من السيرفر
        errorMessage = 'تعذر الاتصال بالخادم. تأكد من تشغيل السيرفر';
      } else {
        // خطأ في إعداد الطلب
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // ✅ دالة تسجيل الخروج
  const logout = () => {
    console.log('🚪 تسجيل الخروج');
    
    // مسح من state
    setUser(null);
    setToken(null);
    setError(null);
    
    // مسح من localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refresh');
    
    console.log('✅ تم تسجيل الخروج بنجاح');
  };

  // ✅ التحقق من حالة المصادقة عند تحميل التطبيق
  const checkAuth = async () => {
    try {
      setLoading(true);
      setError(null);

      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      console.log('📂 التحقق من المصادقة:', { 
        hasToken: !!storedToken, 
        hasUser: !!storedUser 
      });

      if (!storedToken) {
        console.log('❌ لا يوجد توكن مخزن');
        setLoading(false);
        return;
      }

      // ✅ تعيين التوكن أولاً
      setToken(storedToken);
      
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          
          // ✅ إصلاح: إضافة timestamp لصورة البروفايل
          if (userData.profile_image) {
            userData.profile_image = `${userData.profile_image.split('?')[0]}?t=${new Date().getTime()}`;
          }
          
          setUser(userData);
          console.log('✅ تم تعيين بيانات المستخدم من localStorage:', userData.username);
        } catch (parseError) {
          console.error('❌ خطأ في تحليل بيانات المستخدم:', parseError);
        }
      }

      // ✅ التحقق من صحة التوكن مع السيرفر
      try {
        // ✅ استخدام المسار الصحيح للحصول على بيانات المستخدم
        const response = await api.get('/auth/me/');
        console.log('✅ التوكن صالح - بيانات المستخدم من السيرفر:', response.data);
        
        if (response.data.success) {
          let userData = response.data.user;
          
          // ✅ إصلاح: إضافة timestamp لصورة البروفايل
          if (userData.profile_image) {
            userData.profile_image = `${userData.profile_image}?t=${new Date().getTime()}`;
          }
          
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        }
      } catch (serverError) {
        console.warn('⚠️ التوكن غير صالح:', serverError.response?.status);
        
        if (serverError.response?.status === 401) {
          // محاولة تجديد التوكن
          const newToken = await handleTokenExpiry();
          if (newToken) {
            // الحصول على بيانات المستخدم مرة أخرى
            try {
              const userResponse = await api.get('/auth/me/');
              if (userResponse.data.success) {
                let userData = userResponse.data.user;
                
                // ✅ إصلاح: إضافة timestamp لصورة البروفايل
                if (userData.profile_image) {
                  userData.profile_image = `${userData.profile_image}?t=${new Date().getTime()}`;
                }
                
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                return;
              }
            } catch (userError) {
              console.error('❌ فشل جلب بيانات المستخدم بعد تجديد التوكن:', userError);
            }
          }
        } else {
          // إذا لم يكن خطأ 401، قد يكون المسار غير موجود
          console.log('⚠️ قد يكون المسار /auth/me/ غير متوفر، استخدام بيانات localStorage');
        }
      }

    } catch (error) {
      console.error('❌ خطأ في التحقق من المصادقة:', error);
      // لا نقوم بتسجيل الخروج تلقائياً، فقط نستخدم البيانات المحلية
    } finally {
      setLoading(false);
    }
  };

  // ✅ استخدام useEffect للتحقق من المصادقة عند التحميل
  useEffect(() => {
    checkAuth();
  }, []);

  // ✅ دوال مساعدة
  const updateUser = (newUserData) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...newUserData };
    
    // ✅ إصلاح: تحديث timestamp للصورة إذا كانت موجودة
    if (newUserData.profile_image) {
      updatedUser.profile_image = `${newUserData.profile_image.split('?')[0]}?t=${new Date().getTime()}`;
    }
    
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    console.log('✅ تم تحديث بيانات المستخدم في AuthContext');
  };

  // ✅ دالة مخصصة لتحديث الصورة فقط
  const updateUserProfileImage = (imageUrl) => {
    if (user) {
      const updatedUser = {
        ...user,
        profile_image: imageUrl ? `${imageUrl.split('?')[0]}?t=${new Date().getTime()}` : null
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      console.log('✅ تم تحديث صورة البروفايل في AuthContext');
    }
  };

  const clearError = () => {
    setError(null);
  };

  const isAdmin = () => {
    return user && (user.is_admin || user.is_staff || user.is_superuser);
  };

  const isAuthenticated = () => {
    return !!user && !!token;
  };

  // ✅ دالة تسجيل جديد
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 محاولة تسجيل مستخدم جديد...');

      const response = await api.post('/auth/register/', userData);

      console.log('✅ استجابة التسجيل:', response.data);

      if (response.data.success) {
        const newUser = response.data.user;
        const userToken = response.data.token?.access || response.data.token;

        if (!userToken) {
          throw new Error('لم يتم استلام رمز الدخول من السيرفر');
        }

        // ✅ إضافة timestamp للصورة إذا كانت موجودة
        if (newUser.profile_image) {
          newUser.profile_image = `${newUser.profile_image}?t=${new Date().getTime()}`;
        }

        setUser(newUser);
        setToken(userToken);
        localStorage.setItem('token', userToken);
        localStorage.setItem('user', JSON.stringify(newUser));

        if (response.data.token?.refresh) {
          localStorage.setItem('refresh', response.data.token.refresh);
        }

        console.log('✅ تم التسجيل بنجاح:', newUser.username);
        return { success: true, user: newUser, token: userToken };
      } else {
        throw new Error(response.data.error || 'فشل في التسجيل');
      }

    } catch (error) {
      console.error('❌ خطأ في التسجيل:', error);
      
      let errorMessage = 'حدث خطأ أثناء التسجيل';
      
      if (error.response?.data) {
        const serverError = error.response.data;
        if (serverError.error) {
          errorMessage = serverError.error;
        } else if (serverError.detail) {
          errorMessage = serverError.detail;
        } else if (serverError.message) {
          errorMessage = serverError.message;
        } else if (typeof serverError === 'object') {
          errorMessage = Object.values(serverError).flat().join(', ');
        }
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // ✅ دالة تجديد التوكن
  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh');
      if (!refreshToken) {
        throw new Error('لا يوجد رمز تجديد');
      }

      const response = await api.post('/auth/token/refresh/', {
        refresh: refreshToken
      });

      if (response.data.access) {
        const newToken = response.data.access;
        setToken(newToken);
        localStorage.setItem('token', newToken);
        console.log('✅ تم تجديد التوكن بنجاح');
        return newToken;
      }
    } catch (error) {
      console.error('❌ فشل في تجديد التوكن:', error);
      logout();
      throw error;
    }
  };

  // ✅ دالة الحصول على طلبات المستخدم
  const getUserOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders/');
      return response.data;
    } catch (error) {
      console.error('❌ خطأ في جلب طلبات المستخدم:', error);
      throw error;
    }
  };

  // ✅ القيم المعروضة في Context
  const contextValue = {
    // البيانات الأساسية
    user,
    loading,
    token,
    error,
    
    // الدوال الأساسية
    login,
    logout,
    register,
    refreshToken,
    checkAuth,
    clearError,
    
    // الدوال المساعدة
    updateUser,
    updateUserProfileImage,
    getUserOrders,
    isAdmin: isAdmin(),
    isAuthenticated: isAuthenticated(),
    
    // خصائص مختصرة
    is_admin: user?.is_admin || user?.is_staff || user?.is_superuser || false,
    is_authenticated: !!user && !!token,
    
    // instance axios للاستخدام الخارجي
    api
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// ✅ هوك لاستخدام AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;