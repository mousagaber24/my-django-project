"""
روابط المشروع الرئيسية
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def debug_request(request):
    """
    فيو لفحص الطلبات الواردة - للإ debugging
    """
    print("=" * 60)
    print("🔍 [DEBUG REQUEST] فحص الطلب الوارد")
    print(f"📝 المسار: {request.path}")
    print(f"📋 الطريقة: {request.method}")
    print(f"👤 المستخدم: {request.user}")
    print(f"🔐 التوكن: {request.headers.get('Authorization')}")
    print(f"📦 البيانات: {request.body}")
    print("=" * 60)
    
    return JsonResponse({
        'success': True,
        'message': 'تم استقبال الطلب',
        'path': request.path,
        'method': request.method,
        'user': str(request.user),
        'authenticated': request.user.is_authenticated
    })


@csrf_exempt
def health_check(request):
    """
    فيو للتحقق من صحة الخادم
    """
    return JsonResponse({
        'status': 'healthy',
        'service': 'Django Backend',
        'timestamp': '2024-01-01T00:00:00Z'
    })


# محاولة تحميل Swagger إذا كان مثبتاً
try:
    from drf_yasg.views import get_schema_view
    from drf_yasg import openapi
    from rest_framework import permissions
    
    schema_view = get_schema_view(
        openapi.Info(
            title="Food Delivery API",
            default_version='v1',
            description="واجهة برمجة التطبيقات لنظام توصيل الطعام",
            terms_of_service="https://www.google.com/policies/terms/",
            contact=openapi.Contact(email="contact@fooddelivery.local"),
            license=openapi.License(name="BSD License"),
        ),
        public=True,
        permission_classes=(permissions.AllowAny,),
    )
    SWAGGER_AVAILABLE = True
    print("✅ تم تحميل Swagger بنجاح")
except ImportError:
    SWAGGER_AVAILABLE = False
    print("⚠️ drf_yasg غير مثبت - سيتم تعطيل Swagger")

urlpatterns = [
    # 🛠️ لوحة الإدارة
    path('admin/', admin.site.urls),

    # 🍽️ تطبيق الوجبات والإضافات
    path('api/menu/', include('menu.urls')),

    # 👤 تطبيق الحسابات والمصادقة
    path('api/auth/', include('accounts.urls')),

    # 🛒 تطبيق الطلبات
    path('api/orders/', include('orders.urls')),
    
    # 🔍 مسارات التديبيوج
    path('debug/request/', debug_request, name='debug_request'),
    path('health/', health_check, name='health_check'),
]

# إضافة مسارات Swagger إذا كانت متاحة
if SWAGGER_AVAILABLE:
    urlpatterns += [
        path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
        path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    ]

# 🖼️ إعدادات عرض ملفات الصور والميديا أثناء التطوير
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

print("=" * 50)
print("✅ تم تحميل روابط المشروع بنجاح!")
print(f"📚 Swagger: {'مفعل' if SWAGGER_AVAILABLE else 'معطل'}")
print("=" * 50)