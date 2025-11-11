"""
روابط تطبيق الحسابات والمصادقة
"""
from django.urls import path
from . import views

app_name = 'accounts'

urlpatterns = [
    # =========================================================================
    # 🔐 المصادقة الأساسية
    # =========================================================================
    path('login/', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('activate/', views.activate_account_view, name='activate'),
    path('resend-activation/', views.resend_activation_code, name='resend_activation'),
    
    # =========================================================================
    # 👤 المستخدم والجلسة
    # =========================================================================
    path('me/', views.me_view, name='me'),
    path('user/', views.current_user_view, name='current_user'),
    path('token/refresh/', views.refresh_token_view, name='token_refresh'),
    path('logout/', views.logout_view, name='logout'),
    
    # =========================================================================
    # 📝 الملف الشخصي
    # =========================================================================
    path('profile/update/', views.update_profile_view, name='update_profile'),
    path('password/change/', views.change_password_view, name='change_password'),
    
    # =========================================================================
    # 🆕 المسارات الجديدة المطلوبة للبروفايل
    # =========================================================================
    path('profile/', views.get_user_profile, name='get_user_profile'),
    path('profile/summary/', views.get_user_orders_summary, name='orders_summary'),
    path('profile/link-orders/', views.link_existing_orders, name='link_orders'),
]