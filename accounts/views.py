"""
فيوات تطبيق الحسابات والمصادقة
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
import traceback

# ✅ استيراد السيريالايزرات من التطبيق الحالي
from .serializers import (
    UserProfileSerializer, 
    UserUpdateSerializer,
    UserRegistrationSerializer,
    UserLoginSerializer,
    PasswordChangeSerializer,
    ActivationSerializer
)

# الحصول على نموذج المستخدم المخصص
User = get_user_model()


# =============================================================================
# 🎯 فيوات المصادقة الأساسية
# =============================================================================

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    تسجيل الدخول - فيو محسنة
    """
    try:
        print("=" * 50)
        print("🔄 [LOGIN] بدء عملية تسجيل الدخول...")
        print(f"📦 البيانات الواردة: {request.data}")
        print("=" * 50)
        
        # التحقق من صحة البيانات
        serializer = UserLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'error': 'بيانات الدخول غير صحيحة',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        username = data.get('username')
        password = data.get('password')
        
        # محاولة الحصول على المستخدم
        try:
            user = User.objects.get(username=username)
            print(f"✅ تم العثور على المستخدم: {user.username}")
        except User.DoesNotExist:
            print(f"❌ المستخدم غير موجود: {username}")
            return Response({
                'success': False,
                'error': 'اسم المستخدم أو كلمة المرور غير صحيحة'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # التحقق من كلمة المرور
        if not user.check_password(password):
            print(f"❌ كلمة المرور غير صحيحة للمستخدم: {username}")
            return Response({
                'success': False,
                'error': 'اسم المستخدم أو كلمة المرور غير صحيحة'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # ✅ التحقق من أن الحساب مفعل
        if not user.is_active:
            print(f"❌ الحساب غير مفعل: {username}")
            return Response({
                'success': False,
                'error': 'الحساب غير مفعل. يرجى تفعيل حسابك أولاً.'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # إنشاء التوكن
        refresh = RefreshToken.for_user(user)
        
        print(f"✅ تم تسجيل الدخول بنجاح: {user.username}")
        
        # استخدام السيريالايزر للحصول على بيانات المستخدم
        user_serializer = UserProfileSerializer(user, context={'request': request})
        
        response_data = {
            'success': True,
            'message': 'تم تسجيل الدخول بنجاح',
            'user': user_serializer.data,
            'token': {
                'access': str(refresh.access_token),
                'refresh': str(refresh)
            }
        }
        
        print(f"✅ الرد النهائي: {response_data}")
        return Response(response_data)
        
    except Exception as e:
        print("❌❌❌ [LOGIN ERROR] خطأ في تسجيل الدخول ❌❌❌")
        print(f"💥 الخطأ: {str(e)}")
        print(f"📋 تفاصيل الخطأ: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': f'حدث خطأ أثناء تسجيل الدخول: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """
    تسجيل مستخدم جديد - فيو محسنة
    """
    try:
        print("=" * 50)
        print("🔄 [REGISTER] بدء عملية التسجيل...")
        print(f"📦 البيانات الواردة: {request.data}")
        print("=" * 50)
        
        # استخدام السيريالايزر للتحقق من البيانات
        serializer = UserRegistrationSerializer(data=request.data)
        
        if serializer.is_valid():
            # إنشاء المستخدم
            user = serializer.save()
            
            print(f"✅ تم إنشاء المستخدم: {user.username}")
            print(f"🔑 كود التفعيل: {user.activation_code}")
            print(f"📧 تم إرسال كود التفعيل إلى: {user.email}")
            
            # إنشاء التوكن
            refresh = RefreshToken.for_user(user)
            
            # استخدام السيريالايزر للحصول على بيانات المستخدم
            user_serializer = UserProfileSerializer(user, context={'request': request})
            
            response_data = {
                'success': True,
                'message': 'تم إنشاء الحساب بنجاح. يرجى تفعيل حسابك باستخدام الكود المرسل إلى بريدك الإلكتروني.',
                'user': user_serializer.data,
                'token': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh)
                },
                'activation_required': True,
                'activation_code': user.activation_code  # للإرسال في التطوير فقط
            }
            
            print(f"✅ الرد النهائي: {response_data}")
            return Response(response_data, status=status.HTTP_201_CREATED)
        else:
            print(f"❌ أخطاء التحقق: {serializer.errors}")
            return Response({
                'success': False,
                'error': 'بيانات التسجيل غير صحيحة',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        print("❌❌❌ [REGISTER ERROR] خطأ في التسجيل ❌❌❌")
        print(f"💥 الخطأ: {str(e)}")
        print(f"📋 تفاصيل الخطأ: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': f'حدث خطأ أثناء التسجيل: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def activate_account_view(request):
    """
    تفعيل الحساب - فيو محسنة
    """
    try:
        print("=" * 50)
        print("🔄 [ACTIVATE] بدء عملية التفعيل...")
        print(f"📦 البيانات الواردة: {request.data}")
        print("=" * 50)
        
        # التحقق من صحة البيانات
        serializer = ActivationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'error': 'بيانات التفعيل غير صحيحة',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        activation_code = data.get('activation_code')
        username = data.get('username')
        
        try:
            user = User.objects.get(username=username, activation_code=activation_code)
        except User.DoesNotExist:
            return Response({
                'success': False,
                'error': 'كود التفعيل غير صحيح أو المستخدم غير موجود'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # تفعيل الحساب
        user.activate()
        
        print(f"✅ تم تفعيل الحساب: {user.username}")
        
        # إنشاء توكن جديد بعد التفعيل
        refresh = RefreshToken.for_user(user)
        
        # استخدام السيريالايزر للحصول على بيانات المستخدم
        user_serializer = UserProfileSerializer(user, context={'request': request})
        
        return Response({
            'success': True,
            'message': 'تم تفعيل الحساب بنجاح',
            'user': user_serializer.data,
            'token': {
                'access': str(refresh.access_token),
                'refresh': str(refresh)
            }
        })
        
    except Exception as e:
        print(f"❌ خطأ في التفعيل: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def resend_activation_code(request):
    """
    إعادة إرسال رمز التفعيل
    """
    try:
        username = request.data.get('username')
        
        if not username:
            return Response({
                'success': False,
                'error': 'اسم المستخدم مطلوب'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({
                'success': False,
                'error': 'المستخدم غير موجود'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if user.is_active:
            return Response({
                'success': False,
                'error': 'الحساب مفعل بالفعل'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # إعادة إنشاء كود التفعيل
        user.generate_activation_code()
        user.save()
        
        # إعادة إرسال البريد
        user.send_activation_email()
        
        return Response({
            'success': True,
            'message': 'تم إرسال رمز التفعيل إلى بريدك الإلكتروني',
            'activation_code': user.activation_code  # للإرسال في التطوير فقط
        })
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================================================================
# 👤 فيوات المستخدم والجلسة
# =============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """
    الحصول على بيانات المستخدم الحالي (بديل لـ user/)
    """
    try:
        print("=" * 50)
        print("🔍 [ME] طلب بيانات المستخدم الحالي")
        print(f"👤 المستخدم: {request.user.username}")
        print("=" * 50)
        
        user = request.user
        serializer = UserProfileSerializer(user, context={'request': request})
        
        response_data = {
            'success': True,
            'user': serializer.data
        }
        
        print(f"✅ الرد النهائي: {response_data}")
        return Response(response_data)
        
    except Exception as e:
        print(f"❌ خطأ في جلب بيانات المستخدم: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    """
    الحصول على بيانات المستخدم الحالي (نفس me_view)
    """
    return me_view(request)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """
    تسجيل الخروج
    """
    try:
        print("=" * 50)
        print("🚪 [LOGOUT] تسجيل خروج المستخدم")
        print(f"👤 المستخدم: {request.user.username}")
        print("=" * 50)
        
        # في حالة استخدام JWT، يمكن إضافة التوكن للقائمة السوداء هنا
        return Response({
            'success': True,
            'message': 'تم تسجيل الخروج بنجاح'
        })
        
    except Exception as e:
        print(f"❌ خطأ في تسجيل الخروج: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token_view(request):
    """
    تجديد التوكن
    """
    try:
        print("=" * 50)
        print("🔄 [REFRESH TOKEN] محاولة تجديد التوكن...")
        print(f"📦 البيانات الواردة: {request.data}")
        print("=" * 50)
        
        refresh_token = request.data.get('refresh')
        
        if not refresh_token:
            return Response({
                'success': False,
                'error': 'رمز التحديث مطلوب'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            refresh = RefreshToken(refresh_token)
            user_id = refresh['user_id']
            user = User.objects.get(id=user_id)
            
            # إنشاء توكن جديد
            new_refresh = RefreshToken.for_user(user)
            
            response_data = {
                'success': True,
                'token': {
                    'access': str(new_refresh.access_token),
                    'refresh': str(new_refresh)
                }
            }
            
            print(f"✅ الرد النهائي: {response_data}")
            return Response(response_data)
            
        except Exception as token_error:
            print(f"❌ خطأ في التوكن: {token_error}")
            return Response({
                'success': False,
                'error': 'رمز التحديث غير صالح'
            }, status=status.HTTP_401_UNAUTHORIZED)
            
    except Exception as e:
        print(f"❌ خطأ في تجديد التوكن: {str(e)}")
        return Response({
            'success': False,
            'error': 'فشل في تجديد التوكن'
        }, status=status.HTTP_400_BAD_REQUEST)


# =============================================================================
# 📝 فيوات الملف الشخصي
# =============================================================================

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def update_profile_view(request):
    """
    تحديث بيانات الملف الشخصي - الإصدارة المحسنة
    """
    try:
        print("=" * 60)
        print("🔍 [PROFILE UPDATE] تحديث البروفايل")
        print(f"👤 المستخدم: {request.user.username} (ID: {request.user.id})")
        print(f"📦 البيانات الواردة: {request.data}")
        print(f"📁 الملفات الواردة: {request.FILES}")
        print(f"📝 طريقة الطلب: {request.method}")
        print("=" * 60)
        
        user = request.user
        
        # طباعة البيانات الحالية قبل التحديث
        print(f"📋 البيانات الحالية:")
        print(f"   - first_name: '{user.first_name}'")
        print(f"   - last_name: '{user.last_name}'")
        print(f"   - email: '{user.email}'")
        print(f"   - profile_image: '{user.profile_image}'")
        
        serializer = UserUpdateSerializer(
            user, 
            data=request.data, 
            partial=True,
            context={'request': request}
        )
        
        print("🔍 جاري التحقق من صحة البيانات...")
        if serializer.is_valid():
            print("✅ البيانات صالحة!")
            print(f"📝 البيانات الصالحة: {serializer.validated_data}")
            
            updated_user = serializer.save()
            
            print("✅ تم حفظ التحديثات!")
            print(f"🔄 البيانات بعد التحديث:")
            print(f"   - first_name: '{updated_user.first_name}'")
            print(f"   - last_name: '{updated_user.last_name}'")
            print(f"   - email: '{updated_user.email}'")
            print(f"   - profile_image: '{updated_user.profile_image}'")
            
            # إرجاع البيانات المحدثة كاملة
            profile_serializer = UserProfileSerializer(updated_user, context={'request': request})
            
            response_data = {
                'success': True,
                'message': 'تم تحديث البيانات بنجاح',
                'user': profile_serializer.data
            }
            
            print(f"✅ الرد النهائي: {response_data}")
            return Response(response_data)
        else:
            print("❌❌❌ [VALIDATION ERROR] أخطاء في البيانات ❌❌❌")
            print(f"📋 الأخطاء: {serializer.errors}")
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        print("❌❌❌ [EXCEPTION ERROR] خطأ في التحديث ❌❌❌")
        print(f"💥 الخطأ: {str(e)}")
        print(f"📋 تفاصيل الخطأ: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': f'خطأ في تحديث البيانات: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    """
    تغيير كلمة المرور - فيو محسنة
    """
    try:
        print("=" * 50)
        print("🔐 [CHANGE PASSWORD] تغيير كلمة المرور")
        print(f"👤 المستخدم: {request.user.username}")
        print(f"📦 البيانات الواردة: {request.data}")
        print("=" * 50)
        
        # التحقق من صحة البيانات
        serializer = PasswordChangeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'error': 'بيانات تغيير كلمة المرور غير صحيحة',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        user = request.user
        current_password = data.get('current_password')
        new_password = data.get('new_password')
        
        # التحقق من كلمة المرور الحالية
        if not user.check_password(current_password):
            return Response({
                'success': False,
                'error': 'كلمة المرور الحالية غير صحيحة'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # تغيير كلمة المرور
        user.set_password(new_password)
        user.save()
        
        print(f"✅ تم تغيير كلمة المرور للمستخدم: {user.username}")
        
        return Response({
            'success': True,
            'message': 'تم تغيير كلمة المرور بنجاح'
        })
        
    except Exception as e:
        print(f"❌ خطأ في تغيير كلمة المرور: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================================================================
# 🆕 الفيوات الجديدة المطلوبة للبروفايل
# =============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_profile(request):
    """
    الحصول على بيانات الملف الشخصي للمستخدم (لتوافق الـ Frontend)
    """
    try:
        print("=" * 50)
        print("🔍 [GET PROFILE] طلب الحصول على البروفايل")
        print(f"📱 المستخدم: {request.user.username}")
        print(f"🌐 المسار المطلوب: {request.path}")
        print("=" * 50)
        
        user = request.user
        
        serializer = UserProfileSerializer(user, context={'request': request})
        
        response_data = {
            'success': True,
            'user': serializer.data
        }
        
        print(f"✅ تم إعداد الرد بنجاح")
        return Response(response_data)
        
    except Exception as e:
        print(f"❌ خطأ في جلب البروفايل: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_orders_summary(request):
    """
    الحصول على ملخص طلبات المستخدم
    """
    try:
        print("🔍 [ORDERS SUMMARY] طلب ملخص الطلبات")
        print(f"📱 المستخدم: {request.user.username}")
        
        user = request.user
        
        # استخدام الخصائص الجديدة من المودل
        orders_stats = {
            'total_orders': user.orders_count,
            'pending_orders': user.orders.filter(status='pending').count(),
            'confirmed_orders': user.orders.filter(status='confirmed').count(),
            'preparing_orders': user.orders.filter(status='preparing').count(),
            'ready_orders': user.orders.filter(status='ready').count(),
            'delivered_orders': user.orders.filter(status='delivered').count(),
            'cancelled_orders': user.orders.filter(status='cancelled').count(),
            'total_spent': user.total_spent
        }
        
        print(f"📈 الإحصائيات: {orders_stats}")
        
        # آخر طلب
        last_order = user.get_recent_orders(1)
        last_order_data = OrderSerializer(last_order[0]).data if last_order else None
        
        print(f"🔄 آخر طلب: {last_order_data['order_number'] if last_order_data else 'لا يوجد'}")
        
        return Response({
            'success': True,
            'stats': orders_stats,
            'last_order': last_order_data
        })
        
    except Exception as e:
        print(f"❌ خطأ في جلب ملخص الطلبات: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def link_existing_orders(request):
    """
    ربط الطلبات القديمة برقم الهاتف بالمستخدم الحالي
    """
    try:
        user = request.user
        phone = request.data.get('phone')
        
        if not phone:
            return Response({
                'success': False,
                'error': 'يجب تقديم رقم الهاتف'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # استخدام الدالة الجديدة من المودل
        linked_count = user.link_existing_orders(phone)
        
        return Response({
            'success': True,
            'message': f'تم ربط {linked_count} طلب بحسابك',
            'linked_orders': linked_count
        })
        
    except Exception as e:
        print(f"❌ خطأ في ربط الطلبات: {str(e)}")
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)