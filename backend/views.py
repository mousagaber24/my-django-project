"""
فيوات معالجة الأخطاء للمشروع
"""
from django.http import JsonResponse
from django.views.decorators.csrf import requires_csrf_token
from django.views.defaults import page_not_found, server_error, bad_request, permission_denied

@requires_csrf_token
def custom_bad_request(request, exception=None):
    """
    معالجة خطأ 400 - Bad Request
    """
    return JsonResponse({
        'success': False,
        'error': 'طلب غير صحيح',
        'message': 'الطلب المرسل غير صحيح أو يحتوي على أخطاء',
        'status_code': 400
    }, status=400)

@requires_csrf_token
def custom_permission_denied(request, exception=None):
    """
    معالجة خطأ 403 - Permission Denied
    """
    return JsonResponse({
        'success': False,
        'error': 'صلاحية مرفوضة',
        'message': 'ليس لديك الصلاحية للوصول إلى هذا المورد',
        'status_code': 403
    }, status=403)

@requires_csrf_token
def custom_page_not_found(request, exception=None):
    """
    معالجة خطأ 404 - Page Not Found
    """
    return JsonResponse({
        'success': False,
        'error': 'الصفحة غير موجودة',
        'message': 'الصفحة التي تبحث عنها غير موجودة',
        'status_code': 404
    }, status=404)

@requires_csrf_token
def custom_server_error(request):
    """
    معالجة خطأ 500 - Server Error
    """
    return JsonResponse({
        'success': False,
        'error': 'خطأ في الخادم',
        'message': 'حدث خطأ داخلي في الخادم',
        'status_code': 500
    }, status=500)