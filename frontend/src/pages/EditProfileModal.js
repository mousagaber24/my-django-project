import React, { useState, useRef, useEffect } from 'react';
import './EditProfileModal.css';

const EditProfileModal = ({ show, onClose, user, api, onUpdate, currentProfileImage }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (show && user) {
      console.log('🔄 تهيئة بيانات التعديل:', user);
      
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || ''
      });
      
      // ✅ إصلاح: إضافة timestamp لمنع التخزين المؤقت
      const imageWithTimestamp = currentProfileImage ? 
        `${currentProfileImage.split('?')[0]}?t=${new Date().getTime()}` : 
        null;
      
      setImagePreview(imageWithTimestamp);
      setProfileImage(null);
      setError('');
      setSuccess('');
      
      console.log('✅ تم تعيين البيانات الأولية:', {
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        hasImage: !!imageWithTimestamp
      });
    }
  }, [show, user, currentProfileImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    console.log(`📝 تغيير حقل ${name}:`, value);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log("📁 ملف مختار:", {
        name: file.name,
        type: file.type,
        size: file.size,
        sizeMB: (file.size / (1024 * 1024)).toFixed(2) + 'MB'
      });
      
      // التحقق من نوع الملف
      if (!file.type.startsWith('image/')) {
        setError('الرجاء اختيار ملف صورة فقط (JPG, PNG, GIF)');
        return;
      }
      
      // التحقق من حجم الملف (5MB كحد أقصى)
      if (file.size > 5 * 1024 * 1024) {
        setError('حجم الصورة يجب أن يكون أقل من 5MB');
        return;
      }

      setProfileImage(file);
      setError('');
      
      const reader = new FileReader();
      reader.onload = (e) => {
        console.log("🖼️ معاينة الصورة تم إنشاؤها");
        setImagePreview(e.target.result);
      };
      reader.onerror = () => {
        console.error("❌ خطأ في قراءة الملف");
        setError('خطأ في قراءة ملف الصورة');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => {
    console.log("🗑️ حذف الصورة المختارة");
    setProfileImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log("📤 بدء إرسال البيانات...");
      console.log("📝 البيانات النصية:", formData);
      console.log("🖼️ ملف الصورة:", profileImage ? {
        name: profileImage.name,
        size: profileImage.size,
        type: profileImage.type
      } : 'لا يوجد');

      const submitData = new FormData();
      
      // إضافة البيانات النصية
      submitData.append('first_name', formData.first_name.trim());
      submitData.append('last_name', formData.last_name.trim());
      // ❌ لا نرسل البريد الإلكتروني لأنه لا يمكن تغييره
      // submitData.append('email', formData.email.trim());
      
      // إضافة الصورة إذا كانت موجودة
      if (profileImage) {
        submitData.append('profile_image', profileImage);
        console.log("✅ تم إضافة صورة البروفايل إلى FormData");
      }

      console.log("📦 محتويات FormData:");
      for (let [key, value] of submitData.entries()) {
        console.log(`  ${key}:`, value instanceof File ? 
          `${value.name} (${(value.size / 1024).toFixed(2)} KB)` : 
          value
        );
      }

      // ✅ التصحيح: استخدام المسار الصحيح
      const response = await api.put(
        '/auth/profile/update/',  // ✅ المسار الصحيح
        submitData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      console.log("✅ الاستجابة الناجحة:", response.data);

      if (response.data.success) {
        setSuccess('تم تحديث البيانات بنجاح');
        
        // ✅ إصلاح: إضافة timestamp للصورة المحدثة
        const updatedUser = response.data.user;
        if (updatedUser.profile_image) {
          updatedUser.profile_image = `${updatedUser.profile_image}?t=${new Date().getTime()}`;
        }
        
        console.log('✅ البيانات المحدثة:', {
          first_name: updatedUser.first_name,
          last_name: updatedUser.last_name,
          email: updatedUser.email,
          profile_image: updatedUser.profile_image ? 'موجود' : 'غير موجود'
        });
        
        if (onUpdate) {
          onUpdate(updatedUser);
        }
        
        setTimeout(() => {
          handleClose();
        }, 1500);
      } else {
        throw new Error(response.data.error || 'فشل في تحديث البيانات');
      }
    } catch (err) {
      console.error('❌ Error updating profile:', err);
      console.log("📋 تفاصيل الخطأ:", err.response?.data);
      
      let errorMessage = 'فشل في تحديث البيانات';
      
      if (err.response?.status === 401) {
        errorMessage = 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.';
      } else if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        if (typeof errors === 'object') {
          errorMessage = Object.values(errors).flat().join(', ');
        } else {
          errorMessage = errors;
        }
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.response?.status === 400) {
        errorMessage = 'بيانات غير صحيحة - تأكد من صحة البيانات المدخلة';
      } else if (err.response?.status === 413) {
        errorMessage = 'حجم الصورة كبير جداً';
      } else if (err.response?.status === 500) {
        errorMessage = 'خطأ في الخادم - حاول مرة أخرى';
      } else if (err.code === 'NETWORK_ERROR') {
        errorMessage = 'تعذر الاتصال بالخادم';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    console.log('🚪 إغلاق نافذة التعديل');
    setError('');
    setSuccess('');
    setProfileImage(null);
    
    // ✅ إصلاح: إعادة تعيين المعاينة بالصورة الحالية مع timestamp
    const imageWithTimestamp = currentProfileImage ? 
      `${currentProfileImage.split('?')[0]}?t=${new Date().getTime()}` : 
      null;
    
    setImagePreview(imageWithTimestamp);
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || ''
    });
    onClose();
  };

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">تعديل البيانات الشخصية</h2>
          <button 
            className="close-button" 
            onClick={handleClose}
            disabled={loading}
            aria-label="إغلاق النافذة"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
        
        {success && (
          <div className="success-message">
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          {/* قسم صورة البروفايل */}
          <div className="image-section">
            <label className="image-label">صورة البروفايل:</label>
            <div 
              className={`image-upload-area ${loading ? 'loading' : ''}`}
              onClick={() => !loading && fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="image-preview-container">
                  <img 
                    src={imagePreview} 
                    alt="معاينة الصورة" 
                    className="image-preview"
                    onError={(e) => {
                      console.log('❌ فشل تحميل صورة المعاينة');
                      e.target.style.display = 'none';
                      setImagePreview(null);
                    }}
                  />
                  <div className="image-actions">
                    <button 
                      type="button"
                      className="remove-image-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleImageRemove();
                      }}
                      disabled={loading}
                    >
                      🗑️ حذف
                    </button>
                    <button 
                      type="button"
                      className="change-image-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      disabled={loading}
                    >
                      📷 تغيير
                    </button>
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <div className="upload-icon">📷</div>
                  <p className="upload-text">
                    {loading ? 'جاري التحميل...' : 'انقر لاختيار صورة'}
                  </p>
                  <small className="upload-hint">PNG, JPG, GIF - أقل من 5MB</small>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="file-input"
                disabled={loading}
                aria-label="اختيار صورة البروفايل"
              />
            </div>
          </div>

          {/* البيانات النصية */}
          <div className="form-group">
            <label className="form-label">
              الاسم الأول:
              <span className="required"> *</span>
            </label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className="form-input"
              placeholder="أدخل الاسم الأول"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              الاسم الأخير:
              <span className="required"> *</span>
            </label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className="form-input"
              placeholder="أدخل الاسم الأخير"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              البريد الإلكتروني:
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              className="form-input"
              style={{
                backgroundColor: '#f7fafc',
                color: '#718096',
                cursor: 'not-allowed'
              }}
              placeholder="البريد الإلكتروني"
              disabled={true}
              readOnly
            />
            <small className="help-text">
              ❌ لا يمكن تغيير البريد الإلكتروني
            </small>
          </div>

          {/* أزرار الإجراءات */}
          <div className="buttons-container">
            <button
              type="submit"
              className={`submit-button ${loading ? 'submit-button:disabled' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  جاري الحفظ...
                </>
              ) : (
                '💾 حفظ التغييرات'
              )}
            </button>
            
            <button
              type="button"
              className="cancel-button"
              onClick={handleClose}
              disabled={loading}
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;