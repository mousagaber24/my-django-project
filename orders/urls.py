"""
روابط تطبيق الطلبات
"""
from django.urls import path
from . import views

app_name = 'orders'

urlpatterns = [
    # =========================================================================
    # 🛒 إدارة الطلبات الأساسية
    # =========================================================================
    
    # إنشاء طلب جديد
    path('create/', views.create_order, name='order-create'),
    
    # الحصول على طلبات المستخدم
    path('my-orders/', views.my_orders, name='my-orders'),
    path('user-orders/', views.get_user_orders, name='user-orders'),
    
    # الحصول على طلبات برقم الهاتف (لغير المسجلين)
    path('by-phone/', views.get_orders_by_phone, name='orders-by-phone'),
    
    # تفاصيل طلب محدد
    path('<str:order_number>/', views.get_order_detail, name='order-detail'),
    
    # =========================================================================
    # 🔄 عمليات الطلبات المتقدمة
    # =========================================================================
    
    # تحديث حالة الطلب (للمسؤولين)
    path('<str:order_number>/update-status/', views.update_order_status, name='update-order-status'),
    
    # إلغاء الطلب
    path('<str:order_number>/cancel/', views.cancel_order, name='cancel-order'),
    
    # =========================================================================
    # 📊 إحصائيات وتقارير
    # =========================================================================
    
    # إحصائيات الطلبات
    path('stats/', views.get_order_stats, name='order-stats'),
    
    # أحدث الطلبات
    path('recent/', views.get_recent_orders, name='recent-orders'),
]