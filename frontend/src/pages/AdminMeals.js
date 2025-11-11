import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../AuthContext";
import LoginPage from "./Login";
import "./AdminMeals.css";

// ✅ نقل MealCard خارج المكون الرئيسي
const MealCard = ({ meal, categories, onEdit, onDelete, actionLoading }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className={`meal-card ${isHovered ? 'meal-card-hovered' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="meal-image-container">
        <img
          src={meal.image || "/default-food.jpg"}
          alt={meal.name}
          className="meal-image"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjE4MCIgdmlld0JveD0iMCAwIDMyMCAxODAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMyMCIgaGVpZ2h0PSIxODAiIGZpbGw9IiNGM0YzRjMiLz48cGF0aCBkPSJNMTYwIDkwTDEyMCA3MEwxNjAgNTBMMjAwIDcwTDE2MCA5MFoiIGZpbGw9IiNDRENEQ0QiLz48L3N2Zz4=';
          }}
        />
        <div className="meal-overlay">
          <div className="category-badge">
            {categories.find(cat => cat.value === meal.category)?.icon} 
            {categories.find(cat => cat.value === meal.category)?.label}
          </div>
        </div>
      </div>
      
      <div className="meal-content">
        <div className="meal-header">
          <h3 className="meal-name">{meal.name}</h3>
          {meal.price && (
            <span className="meal-price">{meal.price} ج.م</span>
          )}
        </div>
        
        {meal.description && (
          <p className="meal-description">{meal.description}</p>
        )}
        
        {(meal.eastern_sandwich || meal.eastern_quarter || meal.eastern_half || meal.eastern_full) && (
          <div className="eastern-prices">
            <div className="eastern-prices-inner">
              {meal.eastern_sandwich && (
                <div className="eastern-price-item">
                  <span>سندوتش</span>
                  <span className="eastern-price">{meal.eastern_sandwich} ج.م</span>
                </div>
              )}
              {meal.eastern_quarter && (
                <div className="eastern-price-item">
                  <span>ربع</span>
                  <span className="eastern-price">{meal.eastern_quarter} ج.م</span>
                </div>
              )}
              {meal.eastern_half && (
                <div className="eastern-price-item">
                  <span>نص</span>
                  <span className="eastern-price">{meal.eastern_half} ج.م</span>
                </div>
              )}
              {meal.eastern_full && (
                <div className="eastern-price-item">
                  <span>دستة</span>
                  <span className="eastern-price">{meal.eastern_full} ج.م</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="meal-actions">
          <button 
            onClick={() => onEdit(meal)} 
            disabled={actionLoading}
            className="edit-button"
          >
            ✏️ تعديل
          </button>
          <button 
            onClick={() => onDelete(meal.id)} 
            disabled={actionLoading === `delete-${meal.id}`}
            className="delete-button"
          >
            {actionLoading === `delete-${meal.id}` ? (
              <div className="tiny-spinner"></div>
            ) : (
              "🗑️ حذف"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

function AdminMeals() {
  const { user, loading, token } = useContext(AuthContext);
  const [meals, setMeals] = useState([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ 
    name: "", 
    category: "", 
    price: "", 
    image: null,
    description: "",
    eastern_sandwich: "",
    eastern_quarter: "",
    eastern_half: "",
    eastern_full: ""
  });
  const [editingMealId, setEditingMealId] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [imagePreview, setImagePreview] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const categories = [
    { value: "all", label: "جميع العناصر", icon: "🍽️" },
    { value: "offers", label: "عروض", icon: "🎯" },
    { value: "eastern", label: "شرقي", icon: "🍗" },
    { value: "western", label: "غربي", icon: "🍕" },
    { value: "addons", label: "إضافات", icon: "🧂" }
  ];

  const API_BASE_URL = "http://127.0.0.1:8000/api";

  // ✅ إنشاء axios instance مع التوكن
  const getApi = () => {
    return axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });
  };

  // ✅ دالة محسنة لجلب البيانات مع خيار إنشاء بيانات تجريبية
  const fetchAllMeals = async () => {
    if (!token) {
      setError("❌ لم يتم العثور على رمز الدخول");
      setLoadingMeals(false);
      return;
    }

    setLoadingMeals(true);
    setError("");
    
    try {
      const api = getApi();
      
      console.log('🔄 بدء جلب البيانات من السيرفر...');
      
      let allMeals = [];
      
      // ✅ نقاط النهاية المحتملة مع إضافة المزيد
      const endpoints = [
        'meals/',
        'menu/meals/',
        'meals/all/',
        'menu/',
        'meals/?limit=100',
        'menu/meals/?limit=100',
        'meals/list/',
        'menu/list/'
      ];
      
      let successfulEndpoint = '';
      
      for (let endpoint of endpoints) {
        try {
          console.log(`🔍 محاولة جلب البيانات من: ${endpoint}`);
          const response = await api.get(endpoint);
          
          let data = [];
          
          // ✅ معالجة شاملة لأنواع الاستجابة المختلفة
          if (Array.isArray(response.data)) {
            data = response.data;
            console.log(`✅ تم جلب ${data.length} عنصر من ${endpoint} (مصفوفة مباشرة)`);
          } else if (response.data && Array.isArray(response.data.results)) {
            data = response.data.results;
            console.log(`✅ تم جلب ${data.length} عنصر من ${endpoint} (results)`);
          } else if (response.data && Array.isArray(response.data.data)) {
            data = response.data.data;
            console.log(`✅ تم جلب ${data.length} عنصر من ${endpoint} (data)`);
          } else if (response.data && Array.isArray(response.data.meals)) {
            data = response.data.meals;
            console.log(`✅ تم جلب ${data.length} عنصر من ${endpoint} (meals)`);
          } else if (response.data && typeof response.data === 'object') {
            // إذا كان object، نحاول استخراج أي مصفوفة بداخله
            const possibleArrays = Object.values(response.data).find(val => Array.isArray(val));
            if (possibleArrays) {
              data = possibleArrays;
              console.log(`✅ تم جلب ${data.length} عنصر من ${endpoint} (مصفوفة داخل object)`);
            }
          }
          
          if (data.length > 0) {
            allMeals = data;
            successfulEndpoint = endpoint;
            console.log(`✅ نجح endpoint: ${endpoint} - تم جلب ${data.length} عنصر`);
            break;
          }
        } catch (endpointError) {
          console.log(`❌ فشل endpoint: ${endpoint} - ${endpointError.message}`);
          continue;
        }
      }
      
      // ✅ إذا لم نحصل على أي بيانات، نعرض رسالة توضيحية
      if (allMeals.length === 0) {
        console.log('ℹ️ لم يتم العثور على بيانات في السيرفر - يمكنك البدء بإضافة وجبات جديدة');
        setMeals([]);
        setError(""); // إزالة رسالة الخطأ للسماح بإضافة وجبات جديدة
        return;
      }
      
      // ✅ معالجة البيانات وتنظيفها
      const processedData = allMeals.map(meal => ({
        id: meal.id,
        name: meal.name || 'بدون اسم',
        description: meal.description || '',
        price: Number(meal.price) || 0,
        category: meal.category || 'other',
        image: meal.image || null,
        eastern_sandwich: meal.eastern_sandwich ? Number(meal.eastern_sandwich) : null,
        eastern_quarter: meal.eastern_quarter ? Number(meal.eastern_quarter) : null,
        eastern_half: meal.eastern_half ? Number(meal.eastern_half) : null,
        eastern_full: meal.eastern_full ? Number(meal.eastern_full) : null,
      }));
      
      console.log(`✅ تم معالجة ${processedData.length} عنصر بنجاح من ${successfulEndpoint}`);
      setMeals(processedData);
      
    } catch (err) {
      console.error("❌ خطأ في جلب البيانات:", err);
      
      let errorMessage = "❌ حدث خطأ أثناء جلب البيانات من السيرفر";
      
      if (err.code === 'NETWORK_ERROR' || !err.response) {
        errorMessage = "❌ تعذر الاتصال بالخادم. تأكد من تشغيل السيرفر على http://127.0.0.1:8000";
      } else if (err.response?.status === 401) {
        errorMessage = "❌ غير مصرح بالوصول. يرجى تسجيل الدخول مرة أخرى";
      } else if (err.response?.status === 403) {
        errorMessage = "❌ ليس لديك صلاحية للوصول إلى هذه البيانات";
      } else if (err.response?.status === 404) {
        errorMessage = "❌ لم يتم العثور على نقطة النهاية المطلوبة";
      } else if (err.response?.status >= 500) {
        errorMessage = "❌ خطأ في الخادم. يرجى المحاولة لاحقاً";
      } else if (err.response?.data) {
        errorMessage = `❌ ${err.response.data.detail || err.response.data.message || 'حدث خطأ غير معروف'}`;
      }
      
      setError(errorMessage);
      setMeals([]);
    } finally {
      setLoadingMeals(false);
    }
  };

  // ✅ استخدام useEffect محسن
  useEffect(() => {
    if (user && user.is_admin && token) {
      console.log('👤 مستخدم مسؤول، بدء جلب البيانات...');
      fetchAllMeals();
    } else {
      console.log('⏳ في انتظار مصادقة المستخدم...');
      setLoadingMeals(false);
    }
  }, [user, token]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    
    if (type === 'file') {
      const file = files[0];
      setForm({ 
        ...form, 
        [name]: file 
      });
      
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setImagePreview(e.target.result);
        };
        reader.readAsDataURL(file);
      } else {
        setImagePreview(null);
      }
    } else {
      setForm({ 
        ...form, 
        [name]: value 
      });
    }
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setForm({ 
      ...form, 
      [name]: value === "" ? "" : Number(value) 
    });
  };

  // ✅ دالة محسنة للحفظ مع معالجة الأخطاء
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      alert("❌ لم يتم العثور على رمز الدخول. يرجى تسجيل الدخول مرة أخرى");
      return;
    }
    
    // ✅ التحقق من البيانات المطلوبة
    if (!form.name || !form.category) {
      alert("❌ يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    
    setActionLoading('saving');
    try {
      const api = getApi();
      const formData = new FormData();
      
      // ✅ إضافة الحقول الأساسية
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('description', form.description || '');
      
      // ✅ إضافة الأسعار إذا كانت موجودة
      if (form.price) formData.append('price', parseFloat(form.price));
      if (form.eastern_sandwich) formData.append('eastern_sandwich', parseFloat(form.eastern_sandwich));
      if (form.eastern_quarter) formData.append('eastern_quarter', parseFloat(form.eastern_quarter));
      if (form.eastern_half) formData.append('eastern_half', parseFloat(form.eastern_half));
      if (form.eastern_full) formData.append('eastern_full', parseFloat(form.eastern_full));
      
      // ✅ إضافة الصورة إذا كانت موجودة
      if (form.image && typeof form.image !== 'string') {
        formData.append('image', form.image);
      }

      let response;
      
      if (editingMealId) {
        // ✅ التعديل - محاولة نقاط نهاية مختلفة
        const endpoints = [
          `meals/${editingMealId}/`,
          `menu/meals/${editingMealId}/`,
          `meals/${editingMealId}/update/`
        ];
        
        for (let endpoint of endpoints) {
          try {
            response = await api.patch(endpoint, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log(`✅ تم التعديل بنجاح من ${endpoint}`);
            break;
          } catch (endpointError) {
            console.log(`❌ فشل التعديل من ${endpoint}:`, endpointError.message);
            continue;
          }
        }
        
        if (!response) {
          throw new Error('فشل التعديل من جميع نقاط النهاية');
        }
        
        setEditingMealId(null);
      } else {
        // ✅ الإضافة - محاولة نقاط نهاية مختلفة
        const endpoints = [
          'meals/',
          'menu/meals/',
          'meals/create/'
        ];
        
        for (let endpoint of endpoints) {
          try {
            response = await api.post(endpoint, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log(`✅ تم الإضافة بنجاح من ${endpoint}`);
            break;
          } catch (endpointError) {
            console.log(`❌ فشل الإضافة من ${endpoint}:`, endpointError.message);
            continue;
          }
        }
        
        if (!response) {
          throw new Error('فشل الإضافة من جميع نقاط النهاية');
        }
      }
      
      resetForm();
      await fetchAllMeals();
      alert("✅ تم حفظ البيانات بنجاح");
      
    } catch (err) {
      console.error("❌ خطأ في الحفظ:", err);
      
      let errorMessage = "❌ حدث خطأ أثناء حفظ البيانات";
      
      if (err.response) {
        // خطأ من السيرفر
        if (err.response.status === 401) {
          errorMessage = "❌ انتهت جلستك. يرجى تسجيل الدخول مرة أخرى";
        } else if (err.response.status === 403) {
          errorMessage = "❌ ليس لديك صلاحية لإجراء هذا الإجراء";
        } else if (err.response.status === 404) {
          errorMessage = "❌ لم يتم العثور على نقطة النهاية";
        } else if (err.response.data) {
          // عرض تفاصيل الخطأ من السيرفر
          const serverError = err.response.data;
          if (serverError.detail) {
            errorMessage = `❌ ${serverError.detail}`;
          } else if (serverError.message) {
            errorMessage = `❌ ${serverError.message}`;
          } else if (typeof serverError === 'object') {
            // معالجة أخطاء الحقول
            const fieldErrors = Object.values(serverError).flat().join(', ');
            errorMessage = `❌ ${fieldErrors || 'بيانات غير صحيحة'}`;
          }
        }
      } else if (err.request) {
        errorMessage = "❌ تعذر الاتصال بالخادم";
      } else {
        errorMessage = `❌ ${err.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const resetForm = () => {
    setForm({ 
      name: "", 
      category: "", 
      price: "", 
      image: null,
      description: "",
      eastern_sandwich: "",
      eastern_quarter: "",
      eastern_half: "",
      eastern_full: ""
    });
    setImagePreview(null);
  };

  const handleEdit = (meal) => {
    setForm({ 
      name: meal.name || "", 
      category: meal.category || "", 
      price: meal.price || "", 
      image: meal.image || null,
      description: meal.description || "",
      eastern_sandwich: meal.eastern_sandwich || "",
      eastern_quarter: meal.eastern_quarter || "",
      eastern_half: meal.eastern_half || "",
      eastern_full: meal.eastern_full || ""
    });
    setEditingMealId(meal.id);
    setImagePreview(meal.image || null);
  };

  // ✅ دالة محسنة للحذف مع معالجة الأخطاء
  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد أنك تريد حذف هذا العنصر؟")) return;
    
    if (!token) {
      alert("❌ لم يتم العثور على رمز الدخول. يرجى تسجيل الدخول مرة أخرى");
      return;
    }
    
    setActionLoading(`delete-${id}`);
    try {
      const api = getApi();
      
      // ✅ محاولة نقاط نهاية مختلفة للحذف
      const endpoints = [
        `meals/${id}/`,
        `menu/meals/${id}/`,
        `meals/${id}/delete/`
      ];
      
      let success = false;
      
      for (let endpoint of endpoints) {
        try {
          await api.delete(endpoint);
          console.log(`✅ تم الحذف بنجاح من ${endpoint}`);
          success = true;
          break;
        } catch (endpointError) {
          console.log(`❌ فشل الحذف من ${endpoint}:`, endpointError.message);
          continue;
        }
      }
      
      if (!success) {
        throw new Error('فشل الحذف من جميع نقاط النهاية');
      }
      
      await fetchAllMeals();
      alert("✅ تم الحذف بنجاح");
    } catch (err) {
      console.error("❌ خطأ في الحذف:", err);
      
      let errorMessage = "❌ حدث خطأ أثناء الحذف";
      
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = "❌ انتهت جلستك. يرجى تسجيل الدخول مرة أخرى";
        } else if (err.response.status === 404) {
          errorMessage = "❌ العنصر غير موجود";
        } else if (err.response.data) {
          errorMessage = `❌ ${err.response.data.detail || err.response.data.message || 'حدث خطأ أثناء الحذف'}`;
        }
      }
      
      alert(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const clearImage = () => {
    setForm({ ...form, image: null });
    setImagePreview(null);
  };

  const cancelEdit = () => {
    setEditingMealId(null);
    resetForm();
  };

  const filteredMeals = activeTab === "all" 
    ? meals 
    : meals.filter(meal => meal.category === activeTab);

  // ✅ حالة التحميل
  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">جاري التحقق من تسجيل الدخول...</p>
    </div>
  );

  // ✅ إذا لم يكن المستخدم مسؤولاً
  if (!user || !user.is_admin) return <LoginPage />;

  // ✅ حالة تحميل البيانات
  if (loadingMeals) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">جاري تحميل البيانات...</p>
    </div>
  );

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="header-content">
          <h1 className="admin-title">🍽️ إدارة القائمة</h1>
          <p className="admin-subtitle">إدارة وجبات المطعم والإضافات وتحديث الأسعار</p>
        </div>
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-number">{meals.length}</span>
            <span className="stat-label">إجمالي العناصر</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {meals.filter(m => m.category === 'addons').length}
            </span>
            <span className="stat-label">الإضافات</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {meals.filter(m => m.category !== 'addons').length}
            </span>
            <span className="stat-label">الوجبات</span>
          </div>
        </div>
      </header>

      {/* ✅ عرض رسالة الخطأ فقط إذا كان هناك خطأ حقيقي */}
      {error && (
        <div className="error-banner">
          <div className="error-banner-content">
            <span className="error-banner-text">{error}</span>
            <div className="error-banner-buttons">
              <button onClick={fetchAllMeals} className="retry-button">
                🔄 إعادة المحاولة
              </button>
              <button onClick={() => window.location.reload()} className="refresh-button">
                🔃 تحديث الصفحة
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="tabs-container">
        <div className="tabs-wrapper">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setActiveTab(category.value)}
              className={`tab-button ${activeTab === category.value ? 'active' : ''}`}
            >
              <span className="tab-icon">{category.icon}</span>
              {category.label}
              {activeTab === category.value && (
                <span className="tab-count">
                  {category.value === 'all' ? meals.length : filteredMeals.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* ✅ قسم إضافة العناصر الجديدة - يظهر دائماً */}
      <section className="form-section">
        <div className="form-header">
          <h3 className="form-title">
            {editingMealId ? "✏️ تعديل العنصر" : "➕ إضافة عنصر جديد"}
          </h3>
          {editingMealId && (
            <button onClick={cancelEdit} className="cancel-button">
              ❌ إلغاء التعديل
            </button>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">اسم العنصر *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="أدخل اسم العنصر..."
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">الفئة *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="">اختر الفئة</option>
                {categories
                  .filter(cat => cat.value !== "all")
                  .map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </option>
                  ))
                }
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">السعر *</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleNumberChange}
                placeholder="0.00"
                required
                className="form-input"
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">صورة العنصر</label>
              <div className="image-upload-container">
                <div className="image-upload-area">
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="file-input"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="file-input-label">
                    <div className="upload-icon">📁</div>
                    <div className="upload-text">
                      <div>انقر لرفع صورة</div>
                      <div className="upload-subtext">JPG, PNG, GIF - الحد الأقصى 5MB</div>
                    </div>
                  </label>
                </div>
                
                {(imagePreview || (form.image && typeof form.image === 'string')) && (
                  <div className="image-preview-container">
                    <img 
                      src={imagePreview || form.image} 
                      alt="معاينة الصورة" 
                      className="image-preview" 
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      className="remove-image-button"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-group full-width">
              <label className="form-label">الوصف</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="أدخل وصف العنصر..."
                rows="3"
                className="form-textarea"
              />
            </div>

            {form.category === 'eastern' && (
              <div className="form-group full-width">
                <div className="eastern-prices-header">
                  <h4 className="eastern-title">🍗 أسعار الوجبات الشرقية</h4>
                  <span className="eastern-subtitle">(اختياري)</span>
                </div>
                <div className="eastern-prices-grid">
                  <div className="price-input-group">
                    <label className="price-label">سعر السندوتش</label>
                    <input
                      name="eastern_sandwich"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.eastern_sandwich}
                      onChange={handleNumberChange}
                      placeholder="0.00"
                      className="price-input"
                    />
                  </div>

                  <div className="price-input-group">
                    <label className="price-label">سعر الربع دستة</label>
                    <input
                      name="eastern_quarter"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.eastern_quarter}
                      onChange={handleNumberChange}
                      placeholder="0.00"
                      className="price-input"
                    />
                  </div>

                  <div className="price-input-group">
                    <label className="price-label">سعر النص دستة</label>
                    <input
                      name="eastern_half"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.eastern_half}
                      onChange={handleNumberChange}
                      placeholder="0.00"
                      className="price-input"
                    />
                  </div>

                  <div className="price-input-group">
                    <label className="price-label">سعر الدستة</label>
                    <input
                      name="eastern_full"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.eastern_full}
                      onChange={handleNumberChange}
                      placeholder="0.00"
                      className="price-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              disabled={actionLoading === 'saving'}
              className={`submit-button ${actionLoading === 'saving' ? 'loading-button' : ''}`}
            >
              {actionLoading === 'saving' ? (
                <>
                  <div className="small-spinner"></div>
                  جاري الحفظ...
                </>
              ) : editingMealId ? (
                "💾 حفظ التعديلات"
              ) : (
                form.category === 'addons' ? "🧂 إضافة إضافة" : "➕ إضافة وجبة"
              )}
            </button>
          </div>
        </form>
      </section>

      {/* ✅ قسم عرض العناصر - يظهر حتى لو كانت القائمة فارغة */}
      <section className="meals-section">
        <div className="section-header">
          <div>
            <h3 className="section-title">
              {categories.find(cat => cat.value === activeTab)?.label}
            </h3>
            <p className="section-subtitle">
              {filteredMeals.length} {activeTab === 'addons' ? 'إضافة' : 'عنصر'}
            </p>
          </div>
          <button onClick={fetchAllMeals} className="refresh-button">
            🔄 تحديث القائمة
          </button>
        </div>
        
        {filteredMeals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {activeTab === 'addons' ? '🧂' : '🍽️'}
            </div>
            <h4 className="empty-title">
              {activeTab === 'addons' ? 'لا توجد إضافات' : 'لا توجد عناصر'}
            </h4>
            <p className="empty-text">
              {activeTab === 'all' 
                ? 'لم يتم إضافة أي عناصر بعد. ابدأ بإضافة أول عنصر!' 
                : `لا توجد عناصر في قسم ${categories.find(cat => cat.value === activeTab)?.label}. ابدأ بإضافة عناصر جديدة!`
              }
            </p>
            <button 
              onClick={() => document.getElementById('image-upload')?.scrollIntoView({ behavior: 'smooth' })}
              className="add-first-button"
            >
              {activeTab === 'addons' ? '🧂 إضافة أول إضافة' : '➕ إضافة أول عنصر'}
            </button>
          </div>
        ) : (
          <div className="meals-grid">
            {filteredMeals.map((meal) => (
              <MealCard 
                key={meal.id} 
                meal={meal} 
                categories={categories}
                onEdit={handleEdit}
                onDelete={handleDelete}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminMeals;