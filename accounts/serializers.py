"""
سيريالايزرات تطبيق الحسابات
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db.models import Sum
from orders.models import Order
from orders.serializers import OrderSerializer

User = get_user_model()


class UserProfileSerializer(serializers.ModelSerializer):
   
    

    orders_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    recent_orders = serializers.SerializerMethodField()
    profile_image_url = serializers.SerializerMethodField()
    full_name = serializers.SerializerMethodField()
    
   
    is_admin = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            # المعلومات الأساسية
            'id', 
            'username', 
            'email', 
            
            # المعلومات الشخصية
            'first_name', 
            'last_name', 
            'full_name',
            'phone',
            
            # الصورة
            'profile_image',
            'profile_image_url',
            
            
            'is_staff', 
            'is_superuser',
            
           
            'is_admin',
            
            # التواريخ
            'date_joined', 
            'last_login', 
            
            # الإحصائيات
            'orders_count', 
            'total_spent', 
            'recent_orders'
        ]
        read_only_fields = [
            'id', 
            'username', 
            'date_joined', 
            'last_login', 
            'orders_count', 
            'total_spent',
            'is_staff', 
            'is_superuser',
            'is_admin'
        ]

    def get_orders_count(self, obj):
        """
        عدد الطلبات للمستخدم
        """
        try:
            if hasattr(obj, 'orders'):
                return obj.orders.count()
            return 0
        except Exception as e:
            print(f"⚠️ خطأ في حساب عدد الطلبات: {e}")
            return 0

    def get_total_spent(self, obj):
        """
        إجمالي المبلغ المنفق
        """
        try:
            if hasattr(obj, 'orders'):
                total = obj.orders.aggregate(total=Sum('total_price'))['total']
                return float(total) if total else 0.0
            return 0.0
        except Exception as e:
            print(f"⚠️ خطأ في حساب إجمالي الإنفاق: {e}")
            return 0.0

    def get_recent_orders(self, obj):
        """
        آخر 5 طلبات
        """
        try:
            if hasattr(obj, 'orders'):
                recent_orders = obj.orders.all().order_by('-created_at')[:5]
                return OrderSerializer(
                    recent_orders, 
                    many=True,
                    context=self.context
                ).data
            return []
        except Exception as e:
            print(f"⚠️ خطأ في جلب الطلبات الحديثة: {e}")
            return []

    def get_profile_image_url(self, obj):
        """
        الحصول على رابط صورة البروفايل الكامل
        """
        try:
            if obj.profile_image:
                request = self.context.get('request')
                if request:
                    # بناء رابط كامل مع الاستضافة
                    return request.build_absolute_uri(obj.profile_image.url)
                # إذا لم يكن هناك request، ارجع الرابط النسبي
                return obj.profile_image.url
            return None
        except Exception as e:
            print(f"⚠️ خطأ في بناء رابط الصورة: {e}")
            return None

    def get_full_name(self, obj):
        """
        الحصول على الاسم الكامل
        """
        try:
            return obj.get_full_name()
        except Exception as e:
            print(f"⚠️ خطأ في جلب الاسم الكامل: {e}")
            return obj.username

    def get_is_admin(self, obj):
        """
        ✅ تحديد إذا كان المستخدم مسؤولاً
        """
        try:
            return obj.is_staff or obj.is_superuser
        except Exception as e:
            print(f"⚠️ خطأ في تحديد صلاحية المسؤول: {e}")
            return False


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    سيريالايزر لتحديث بيانات المستخدم
    """
    
    profile_image = serializers.ImageField(
        required=False, 
        allow_null=True,
        max_length=None,
        use_url=True,
        help_text="صورة البروفايل الجديدة"
    )
    
    class Meta:
        model = User
        fields = [
            'first_name', 
            'last_name', 
            'email', 
            'profile_image'
        ]
        
    def validate_email(self, value):
        """
        التأكد من أن الإيميل غير مستخدم من قبل مستخدم آخر
        """
        if not value:
            return value
            
        user = self.context['request'].user
        if User.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError('هذا البريد الإلكتروني مستخدم بالفعل')
        return value
    
    def validate_profile_image(self, value):
        """
        التحقق من صحة الصورة
        """
        if value:
            # الأنواع المسموحة
            allowed_types = [
                'image/jpeg', 
                'image/jpg', 
                'image/png', 
                'image/gif', 
                'image/webp'
            ]
            
            if value.content_type not in allowed_types:
                raise serializers.ValidationError(
                    'نوع الملف غير مدعوم. يرجى استخدام صورة (JPEG, PNG, GIF, WebP)'
                )
            
            # التحقق من الحجم (5MB كحد أقصى)
            max_size = 5 * 1024 * 1024
            if value.size > max_size:
                raise serializers.ValidationError('حجم الصورة كبير جداً. الحد الأقصى 5MB')
        
        return value
    
    def update(self, instance, validated_data):
        """
        تحديث بيانات المستخدم
        """
        print(f"🔄 تحديث بيانات المستخدم: {instance.username}")
        
        # تحديث البيانات النصية
        if 'first_name' in validated_data:
            instance.first_name = validated_data['first_name']
            print(f"   - الاسم الأول: {validated_data['first_name']}")
        
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name']
            print(f"   - الاسم الأخير: {validated_data['last_name']}")
        
        if 'email' in validated_data:
            instance.email = validated_data['email'] or None
            print(f"   - البريد الإلكتروني: {validated_data['email']}")
        
        # تحديث الصورة
        if 'profile_image' in validated_data:
            new_image = validated_data['profile_image']
            if new_image is None:
                # حذف الصورة الحالية
                instance.profile_image = None
                print("   - تم حذف صورة البروفايل")
            else:
                # تعيين الصورة الجديدة
                instance.profile_image = new_image
                print(f"   - تم تحديث صورة البروفايل: {new_image.name}")
        
        # حفظ التغييرات
        instance.save()
        
        # تحديث الاسم الكامل
        instance.update_full_name()
        instance.save()
        
        print(f"✅ تم تحديث بيانات المستخدم بنجاح: {instance.username}")
        return instance


class UserRegistrationSerializer(serializers.ModelSerializer):
    
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        min_length=6,
        help_text="كلمة المرور يجب أن تكون 6 أحرف على الأقل"
    )
    
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        help_text="تأكيد كلمة المرور"
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'password',
            'password_confirm'
        ]
        extra_kwargs = {
            'username': {'help_text': 'اسم المستخدم يجب أن يكون فريداً'},
            'email': {'required': True, 'help_text': 'البريد الإلكتروني مطلوب'},
        }

    def validate_username(self, value):
        """
        التحقق من أن اسم المستخدم غير مستخدم
        """
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('اسم المستخدم موجود مسبقاً')
        return value

    def validate_email(self, value):
        """
        التحقق من أن البريد الإلكتروني غير مستخدم
        """
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('البريد الإلكتروني موجود مسبقاً')
        return value

    def validate(self, data):
        """
        التحقق من تطابق كلمات المرور
        """
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': 'كلمات المرور غير متطابقة'
            })
        return data

    def create(self, validated_data):
       
        # إزالة حقل تأكيد كلمة المرور
        validated_data.pop('password_confirm')
        
        # إنشاء المستخدم
        user = User.objects.create_user(**validated_data)
        
        print(f"✅ تم إنشاء مستخدم جديد: {user.username}")
        return user


class UserLoginSerializer(serializers.Serializer):
    
    
    username = serializers.CharField(
        required=True,
        help_text="اسم المستخدم"
    )
    
    password = serializers.CharField(
        required=True,
        style={'input_type': 'password'},
        write_only=True,
        help_text="كلمة المرور"
    )

    def validate(self, data):
        """
        التحقق من صحة بيانات الدخول
        """
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            raise serializers.ValidationError('اسم المستخدم وكلمة المرور مطلوبان')

        return data


class PasswordChangeSerializer(serializers.Serializer):
    
    
    current_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'},
        write_only=True,
        help_text="كلمة المرور الحالية"
    )
    
    new_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'},
        write_only=True,
        min_length=6,
        help_text="كلمة المرور الجديدة (6 أحرف على الأقل)"
    )
    
    new_password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'},
        write_only=True,
        help_text="تأكيد كلمة المرور الجديدة"
    )

    def validate(self, data):
        """
        التحقق من صحة البيانات
        """
        if data['new_password'] != data['new_password_confirm']:
            raise serializers.ValidationError({
                'new_password_confirm': 'كلمات المرور الجديدة غير متطابقة'
            })
        
        if data['current_password'] == data['new_password']:
            raise serializers.ValidationError({
                'new_password': 'كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية'
            })
        
        return data


class ActivationSerializer(serializers.Serializer):
    
    
    username = serializers.CharField(
        required=True,
        help_text="اسم المستخدم"
    )
    
    activation_code = serializers.CharField(
        required=True,
        help_text="كود التفعيل"
    )

    def validate(self, data):
        """
        التحقق من صحة بيانات التفعيل
        """
        username = data.get('username')
        activation_code = data.get('activation_code')

        if not username or not activation_code:
            raise serializers.ValidationError('اسم المستخدم وكود التفعيل مطلوبان')

        return data