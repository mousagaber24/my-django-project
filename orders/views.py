"""
فيوات تطبيق الطلبات
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from .models import Order
from .serializers import (
    OrderCreateSerializer, 
    OrderSerializer, 
    OrderUpdateSerializer,
    OrderStatusSerializer,
    OrderStatsSerializer
)
from django.utils import timezone
import traceback


@api_view(['POST'])
@permission_classes([AllowAny])
def create_order(request):
    """
    إنشاء طلب جديد مع ربط صحيح بالمستخدم
    """
    try:
        user = request.user if request.user.is_authenticated else None
        data = request.data.copy()
        
        print("=" * 60)
        print("🔄 [CREATE ORDER] بدء إنشاء طلب جديد")
        print(f"   - المستخدم: {user.username if user else 'زائر'}")
        print(f"   - مصادق: {request.user.is_authenticated}")
        print(f"   - بيانات الطلب: {list(data.keys())}")
        print("=" * 60)
        
        # ✅ إصلاح: ربط المستخدم إذا كان مسجلاً دخول
        if user and request.user.is_authenticated:
            data['user'] = user.id
            print(f"   - ربط الطلب بالمستخدم: {user.id} - {user.username}")
        else:
            print("   - الطلب بدون مستخدم (طلب زائر)")
        
        serializer = OrderCreateSerializer(data=data, context={'request': request})
        
        if serializer.is_valid():
            order = serializer.save()
            print(f"   ✅ تم إنشاء الطلب: {order.order_number}")
            print(f"   - المستخدم المرتبط: {order.user}")
            print(f"   - البريد: {order.customer_email}")
            print(f"   - الهاتف: {order.customer_phone}")
            print(f"   - الإجمالي: {order.total_price}")
            
            # ✅ إرجاع البيانات باستخدام OrderSerializer الكامل
            order_serializer = OrderSerializer(order, context={'request': request})
            
            return Response({
                'success': True,
                'order_id': order.id,
                'order_number': order.order_number,
                'message': 'تم إنشاء الطلب بنجاح',
                'user_linked': order.user is not None,
                'user_authenticated': bool(user and request.user.is_authenticated),
                'order_data': order_serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            print(f"   ❌ أخطاء التحقق: {serializer.errors}")
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        print("❌❌❌ [CREATE ORDER ERROR] خطأ في إنشاء الطلب ❌❌❌")
        print(f"💥 الخطأ: {str(e)}")
        print(f"📋 تفاصيل الخطأ: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': f'حدث خطأ أثناء إنشاء الطلب: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_orders(request):
    """
    الحصول على طلبات المستخدم المسجل - محسنة
    """
    try:
        print("=" * 50)
        print("🔍 [GET USER ORDERS] طلب طلبات المستخدم")
        print(f"   - المستخدم: {request.user} (ID: {request.user.id})")
        print(f"   - البريد: {request.user.email}")
        print(f"   - الهاتف: {getattr(request.user, 'phone', 'غير محدد')}")
        print("=" * 50)
        
        user = request.user
        
        # ✅ البحث بجميع الطرق الممكنة للعثور على طلبات المستخدم
        orders = Order.objects.filter(
            Q(user=user) | 
            Q(customer_email=user.email) |
            Q(customer_phone=getattr(request.user, 'phone', ''))
        ).order_by('-created_at').distinct()
        
        print(f"   - تم العثور على {orders.count()} طلب للمستخدم")
        
        # طباعة تفاصيل الطلبات للتديبيوج
        for order in orders:
            print(f"   - الطلب: {order.order_number}, الحالة: {order.status}, الإجمالي: {order.total_price}")
            print(f"     المستخدم: {order.user}, البريد: {order.customer_email}, الهاتف: {order.customer_phone}")
        
        serializer = OrderSerializer(orders, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'orders': serializer.data,
            'count': orders.count(),
            'user_info': {
                'username': request.user.username,
                'email': request.user.email,
                'phone': getattr(request.user, 'phone', 'غير محدد'),
                'user_id': request.user.id
            }
        })
        
    except Exception as e:
        print("❌❌❌ [GET USER ORDERS ERROR] خطأ في جلب طلبات المستخدم ❌❌❌")
        print(f"💥 الخطأ: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_orders_by_phone(request):
    """
    الحصول على طلبات برقم الهاتف (لغير المسجلين)
    """
    try:
        phone = request.GET.get('phone')
        if not phone:
            return Response({
                'success': False,
                'error': 'يجب تقديم رقم الهاتف'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        print("=" * 40)
        print("🔍 [ORDERS BY PHONE] طلبات برقم الهاتف")
        print(f"   - الهاتف: {phone}")
        print("=" * 40)
        
        # تنظيف رقم الهاتف
        clean_phone = ''.join(filter(str.isdigit, phone))
        
        orders = Order.objects.filter(customer_phone=clean_phone).order_by('-created_at')
        print(f"   - تم العثور على {orders.count()} طلب للهاتف: {clean_phone}")
        
        serializer = OrderSerializer(orders, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'orders': serializer.data,
            'count': orders.count(),
            'phone': clean_phone
        })
        
    except Exception as e:
        print(f"❌ خطأ في جلب طلبات الهاتف: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_order_detail(request, order_number):
    """
    الحصول على تفاصيل طلب محدد
    """
    try:
        print("=" * 50)
        print("🔍 [ORDER DETAIL] تفاصيل الطلب")
        print(f"   - رقم الطلب: {order_number}")
        print("=" * 50)
        
        try:
            order = Order.objects.get(order_number=order_number)
            print(f"   ✅ تم العثور على الطلب: {order.order_number}")
            print(f"   - العميل: {order.customer_name}")
            print(f"   - الحالة: {order.status}")
        except Order.DoesNotExist:
            print(f"   ❌ الطلب غير موجود: {order_number}")
            return Response({
                'success': False,
                'error': 'الطلب غير موجود'
            }, status=status.HTTP_404_NOT_FOUND)
        
        user = request.user
        
        # ✅ التحقق من الصلاحيات
        if user.is_authenticated:
            # السماح للمستخدم برؤية الطلب إذا كان مرتبطاً به أو بنفس البريد/الهاتف
            if (order.user != user and 
                order.customer_email != user.email and 
                order.customer_phone != getattr(user, 'phone', '')):
                print(f"   ❌ ليس لديه صلاحية لمشاهدة الطلب")
                return Response({
                    'success': False,
                    'error': 'ليس لديك صلاحية لمشاهدة هذا الطلب'
                }, status=status.HTTP_403_FORBIDDEN)
        else:
            # للزوار: التحقق من رقم الهاتف
            phone = request.GET.get('phone')
            if not phone or order.customer_phone != phone:
                print(f"   ❌ يحتاج لتأكيد الهاتف")
                return Response({
                    'success': False,
                    'error': 'يجب تقديم رقم الهاتف الصحيح'
                }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = OrderSerializer(order, context={'request': request})
        
        return Response({
            'success': True,
            'order': serializer.data
        })
        
    except Exception as e:
        print(f"❌ خطأ في جلب تفاصيل الطلب: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):
    """
    endpoint موحد للحصول على طلبات المستخدم
    """
    return get_user_orders(request)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_order_status(request, order_number):
    """
    تحديث حالة الطلب (للمسؤولين والموظفين)
    """
    try:
        print("=" * 50)
        print("🔄 [UPDATE ORDER STATUS] تحديث حالة الطلب")
        print(f"   - رقم الطلب: {order_number}")
        print(f"   - المستخدم: {request.user.username}")
        print("=" * 50)
        
        # التحقق من الصلاحيات
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({
                'success': False,
                'error': 'ليس لديك صلاحية لتغيير حالة الطلب'
            }, status=status.HTTP_403_FORBIDDEN)
        
        try:
            order = Order.objects.get(order_number=order_number)
        except Order.DoesNotExist:
            return Response({
                'success': False,
                'error': 'الطلب غير موجود'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = OrderStatusSerializer(data=request.data)
        if serializer.is_valid():
            new_status = serializer.validated_data['status']
            notes = serializer.validated_data.get('notes', '')
            
            # حفظ الحالة القديمة للسجل
            old_status = order.status
            
            # تحديث الحالة
            order.status = new_status
            order._status_changed = True
            order._old_status = old_status
            order._changed_by = request.user
            
            # حفظ التغييرات
            order.save()
            
            print(f"   ✅ تم تحديث حالة الطلب من {old_status} إلى {new_status}")
            
            return Response({
                'success': True,
                'message': f'تم تحديث حالة الطلب إلى {order.get_status_display_ar()}',
                'order': OrderSerializer(order, context={'request': request}).data
            })
        else:
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        print(f"❌ خطأ في تحديث حالة الطلب: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_order_stats(request):
    """
    الحصول على إحصائيات الطلبات
    """
    try:
        print("=" * 40)
        print("📊 [ORDER STATS] إحصائيات الطلبات")
        print(f"   - المستخدم: {request.user.username}")
        print("=" * 40)
        
        user = request.user
        
        # إحصائيات المستخدم
        user_stats = Order.get_status_stats(user=user)
        user_stats['total_spent'] = user.total_spent
        
        # إحصائيات عامة (للمسؤولين فقط)
        general_stats = None
        if user.is_staff or user.is_superuser:
            general_stats = Order.get_status_stats()
        
        serializer = OrderStatsSerializer(user_stats)
        
        response_data = {
            'success': True,
            'user_stats': serializer.data,
            'user_info': {
                'username': user.username,
                'total_orders': user.orders_count,
                'total_spent': user.total_spent
            }
        }
        
        if general_stats:
            response_data['general_stats'] = OrderStatsSerializer(general_stats).data
        
        return Response(response_data)
        
    except Exception as e:
        print(f"❌ خطأ في جلب إحصائيات الطلبات: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recent_orders(request):
    """
    الحصول على أحدث الطلبات
    """
    try:
        count = int(request.GET.get('count', 5))
        count = min(count, 20)  # حد أقصى 20 طلب
        
        print("=" * 40)
        print("🔄 [RECENT ORDERS] أحدث الطلبات")
        print(f"   - المستخدم: {request.user.username}")
        print(f"   - العدد: {count}")
        print("=" * 40)
        
        user = request.user
        recent_orders = user.get_recent_orders(count)
        
        serializer = OrderSerializer(recent_orders, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'orders': serializer.data,
            'count': len(recent_orders)
        })
        
    except Exception as e:
        print(f"❌ خطأ في جلب أحدث الطلبات: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, order_number):
    """
    إلغاء طلب
    """
    try:
        print("=" * 50)
        print("🚫 [CANCEL ORDER] إلغاء الطلب")
        print(f"   - رقم الطلب: {order_number}")
        print(f"   - المستخدم: {request.user.username}")
        print("=" * 50)
        
        try:
            order = Order.objects.get(order_number=order_number)
        except Order.DoesNotExist:
            return Response({
                'success': False,
                'error': 'الطلب غير موجود'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # التحقق من أن المستخدم هو صاحب الطلب أو مسؤول
        if (order.user != request.user and 
            not request.user.is_staff and 
            not request.user.is_superuser):
            return Response({
                'success': False,
                'error': 'ليس لديك صلاحية لإلغاء هذا الطلب'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # التحقق من إمكانية الإلغاء
        if not order.can_be_cancelled():
            return Response({
                'success': False,
                'error': 'لا يمكن إلغاء الطلب في حالته الحالية'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # إلغاء الطلب
        old_status = order.status
        order.status = Order.STATUS_CANCELLED
        order._status_changed = True
        order._old_status = old_status
        order._changed_by = request.user
        order.save()
        
        print(f"   ✅ تم إلغاء الطلب: {order.order_number}")
        
        return Response({
            'success': True,
            'message': 'تم إلغاء الطلب بنجاح',
            'order': OrderSerializer(order, context={'request': request}).data
        })
        
    except Exception as e:
        print(f"❌ خطأ في إلغاء الطلب: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)