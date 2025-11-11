"""
سيريالايزرات تطبيق الطلبات
"""
from rest_framework import serializers
from .models import Order
from decimal import Decimal


class OrderSerializer(serializers.ModelSerializer):
    """
    سيريالايزر لعرض بيانات الطلب الكاملة
    """
    
    # الحقول المحسوبة
    items_count = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    payment_method_display = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()
    is_active = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = [
            # المعلومات الأساسية
            'id', 
            'order_number', 
            'user',
            
            # العناصر والسعر
            'items', 
            'total_price', 
            'delivery_fee',
            'subtotal',
            'items_count',
            
            # معلومات العميل
            'customer_name', 
            'customer_phone', 
            'customer_email', 
            
            # العنوان والتوصيل
            'address', 
            'location_url', 
            'special_requests',
            
            # الحالة والدفع
            'status', 
            'status_display', 
            'payment_method', 
            'payment_method_display', 
            'payment_status',
            'payment_reference',
            
            # التواريخ
            'created_at', 
            'updated_at',
            
            # الخصائص المحسوبة
            'is_completed', 
            'is_active'
        ]
        read_only_fields = [
            'order_number', 
            'created_at', 
            'updated_at',
            'items_count',
            'status_display',
            'payment_method_display',
            'is_completed',
            'is_active',
            'subtotal'
        ]
    
    def get_items_count(self, obj):
        """
        عدد العناصر في الطلب
        """
        return obj.get_items_count()
    
    def get_status_display(self, obj):
        """
        نص حالة الطلب بالعربية
        """
        return obj.get_status_display_ar()
    
    def get_payment_method_display(self, obj):
        """
        نص طريقة الدفع بالعربية
        """
        return obj.get_payment_method_display_ar()
    
    def get_is_completed(self, obj):
        """
        هل الطلب مكتمل؟
        """
        return obj.is_completed
    
    def get_is_active(self, obj):
        """
        هل الطلب نشط؟
        """
        return obj.is_active
    
    def get_subtotal(self, obj):
        """
        المجموع الفرعي (بدون رسوم التوصيل)
        """
        return float(obj.get_subtotal())
    
    def to_representation(self, instance):
        """
        تحويل البيانات قبل العرض
        """
        representation = super().to_representation(instance)
        
        # ✅ إصلاح: تحويل Decimal إلى float لجميع الحقول الرقمية
        decimal_fields = ['total_price', 'delivery_fee', 'subtotal']
        for field in decimal_fields:
            if field in representation and representation[field] is not None:
                if isinstance(representation[field], Decimal):
                    representation[field] = float(representation[field])
        
        # ✅ إصلاح: معالجة حقل items بشكل صحيح
        if representation.get('items') and isinstance(representation['items'], list):
            for item in representation['items']:
                # معالجة الأسعار في العناصر
                price_fields = ['price', 'total', 'original_price']
                for price_field in price_fields:
                    if price_field in item and isinstance(item[price_field], Decimal):
                        item[price_field] = float(item[price_field])
                
                # معالجة الإضافات
                if 'extras' in item and isinstance(item['extras'], list):
                    for extra in item['extras']:
                        if 'price' in extra and isinstance(extra['price'], Decimal):
                            extra['price'] = float(extra['price'])
        
        # ✅ تنسيق التواريخ
        date_fields = ['created_at', 'updated_at']
        for date_field in date_fields:
            if representation.get(date_field):
                representation[date_field] = instance.created_at.isoformat()
        
        # ✅ إضافة معلومات المستخدم إذا كان موجوداً
        if representation.get('user') and instance.user:
            representation['user_info'] = {
                'id': instance.user.id,
                'username': instance.user.username,
                'email': instance.user.email,
                'full_name': instance.user.get_full_name()
            }
        
        return representation


class OrderCreateSerializer(serializers.ModelSerializer):
    """
    سيريالايزر لإنشاء طلب جديد
    """
    
    class Meta:
        model = Order
        fields = [
            'user',
            'items', 
            'total_price',
            'customer_name',
            'customer_phone', 
            'customer_email', 
            'address', 
            'location_url',
            'special_requests', 
            'payment_method'
        ]
        read_only_fields = ['user']
    
    def validate_items(self, value):
        """
        التحقق من صحة عناصر الطلب
        """
        if not value or not isinstance(value, list):
            raise serializers.ValidationError("يجب تقديم قائمة بالعناصر")
        
        for index, item in enumerate(value):
            if not isinstance(item, dict):
                raise serializers.ValidationError(f"العنصر {index + 1} يجب أن يكون كائن")
            
            # الحقول المطلوبة
            required_fields = ['id', 'name', 'price', 'quantity']
            for field in required_fields:
                if field not in item:
                    raise serializers.ValidationError(f"الحقل {field} مطلوب في العنصر {index + 1}")
            
            # التحقق من أنواع البيانات
            if not isinstance(item['id'], (str, int)):
                raise serializers.ValidationError(f"معرف العنصر {index + 1} يجب أن يكون نص أو رقم")
            
            if not isinstance(item['name'], str):
                raise serializers.ValidationError(f"اسم العنصر {index + 1} يجب أن يكون نص")
            
            if not isinstance(item['price'], (int, float, Decimal)):
                raise serializers.ValidationError(f"سعر العنصر {index + 1} يجب أن يكون رقم")
            
            if not isinstance(item['quantity'], int) or item['quantity'] <= 0:
                raise serializers.ValidationError(f"كمية العنصر {index + 1} يجب أن تكون رقم صحيح موجب")
            
            # التحقق من الإضافات إذا كانت موجودة
            if 'extras' in item:
                if not isinstance(item['extras'], list):
                    raise serializers.ValidationError(f"إضافات العنصر {index + 1} يجب أن تكون قائمة")
                
                for extra_index, extra in enumerate(item['extras']):
                    if not isinstance(extra, dict):
                        raise serializers.ValidationError(f"الإضافة {extra_index + 1} في العنصر {index + 1} يجب أن تكون كائن")
                    
                    extra_required = ['id', 'name', 'price']
                    for extra_field in extra_required:
                        if extra_field not in extra:
                            raise serializers.ValidationError(f"الحقل {extra_field} مطلوب في الإضافة {extra_index + 1}")
        
        return value
    
    def validate_total_price(self, value):
        """
        التحقق من صحة السعر الإجمالي
        """
        if value <= 0:
            raise serializers.ValidationError("السعر الإجمالي يجب أن يكون أكبر من الصفر")
        
        # التحقق من أن السعر الإجمالي يتطابق مع مجموع العناصر
        items = self.initial_data.get('items', [])
        if items:
            calculated_total = 0
            for item in items:
                item_price = item.get('price', 0)
                item_quantity = item.get('quantity', 1)
                calculated_total += item_price * item_quantity
                
                # إضافة أسعار الإضافات
                extras = item.get('extras', [])
                for extra in extras:
                    extra_price = extra.get('price', 0)
                    extra_quantity = extra.get('quantity', 1)
                    calculated_total += extra_price * extra_quantity
            
            # السماح بفرق بسيط بسبب التقريب
            if abs(float(value) - calculated_total) > 1.0:
                raise serializers.ValidationError(
                    f"السعر الإجمالي لا يتطابق مع مجموع العناصر. المتوقع: {calculated_total}, المدخل: {value}"
                )
        
        return value
    
    def validate_customer_phone(self, value):
        """
        التحقق من صحة رقم الهاتف
        """
        if not value or len(value) < 10:
            raise serializers.ValidationError("رقم الهاتف يجب أن يكون صحيحاً ويتكون من 10 أرقام على الأقل")
        
        # إزالة أي مسافات أو رموز
        clean_phone = ''.join(filter(str.isdigit, value))
        if len(clean_phone) < 10:
            raise serializers.ValidationError("رقم الهاتف غير صحيح")
        
        return clean_phone
    
    def validate_customer_email(self, value):
        """
        التحقق من صحة البريد الإلكتروني
        """
        if value and '@' not in value:
            raise serializers.ValidationError("البريد الإلكتروني غير صحيح")
        return value
    
    def create(self, validated_data):
        """
        إنشاء طلب جديد مع ربطه بالمستخدم إذا كان موجوداً
        """
        request = self.context.get('request')
        user = request.user if request and request.user.is_authenticated else None
        
        print(f"🔄 [ORDER CREATE] بدء إنشاء طلب جديد")
        print(f"   - المستخدم: {user.username if user else 'زائر'}")
        print(f"   - البيانات: {validated_data}")
        
        if user and user.is_authenticated:
            validated_data['user'] = user
            print(f"✅ ربط الطلب بالمستخدم: {user.username} (ID: {user.id})")
        else:
            print("⚠️ الطلب بدون مستخدم مسجل")
        
        # ✅ التأكد من وجود customer_email من المستخدم إذا كان مسجلاً
        if not validated_data.get('customer_email') and user and user.email:
            validated_data['customer_email'] = user.email
            print(f"✅ تعيين البريد الإلكتروني من المستخدم: {user.email}")
        
        # ✅ التأكد من وجود customer_name من المستخدم إذا كان مسجلاً
        if not validated_data.get('customer_name') and user:
            validated_data['customer_name'] = user.get_full_name()
            print(f"✅ تعيين الاسم من المستخدم: {user.get_full_name()}")
        
        # ✅ التأكد من وجود customer_phone من المستخدم إذا كان مسجلاً
        if not validated_data.get('customer_phone') and user and user.phone:
            validated_data['customer_phone'] = user.phone
            print(f"✅ تعيين الهاتف من المستخدم: {user.phone}")
        
        # ✅ إنشاء الطلب
        order = Order.objects.create(**validated_data)
        
        print(f"✅ تم إنشاء الطلب بنجاح: {order.order_number}")
        print(f"   - رقم الطلب: {order.order_number}")
        print(f"   - المستخدم: {order.user}")
        print(f"   - البريد: {order.customer_email}")
        print(f"   - الهاتف: {order.customer_phone}")
        print(f"   - الإجمالي: {order.total_price}")
        
        return order


class OrderUpdateSerializer(serializers.ModelSerializer):
    """
    سيريالايزر لتحديث بيانات الطلب (للمسؤولين)
    """
    
    class Meta:
        model = Order
        fields = [
            'status',
            'payment_status',
            'payment_method',
            'payment_reference',
            'delivery_notes',
            'notes',
            'estimated_delivery_time',
            'is_urgent'
        ]
    
    def validate_status(self, value):
        """
        التحقق من صحة حالة الطلب
        """
        valid_statuses = [choice[0] for choice in Order.STATUS_CHOICES]
        if value not in valid_statuses:
            raise serializers.ValidationError(f"حالة الطلب غير صحيحة. الخيارات المتاحة: {valid_statuses}")
        return value
    
    def validate_payment_method(self, value):
        """
        التحقق من صحة طريقة الدفع
        """
        valid_methods = [choice[0] for choice in Order.PAYMENT_CHOICES]
        if value not in valid_methods:
            raise serializers.ValidationError(f"طريقة الدفع غير صحيحة. الخيارات المتاحة: {valid_methods}")
        return value


class OrderStatusSerializer(serializers.Serializer):
    """
    سيريالايزر لتغيير حالة الطلب فقط
    """
    
    status = serializers.ChoiceField(
        choices=Order.STATUS_CHOICES,
        required=True,
        help_text="الحالة الجديدة للطلب"
    )
    
    notes = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text="ملاحظات حول تغيير الحالة"
    )


class OrderStatsSerializer(serializers.Serializer):
    """
    سيريالايزر لإحصائيات الطلبات
    """
    
    total_orders = serializers.IntegerField()
    pending_orders = serializers.IntegerField()
    confirmed_orders = serializers.IntegerField()
    preparing_orders = serializers.IntegerField()
    ready_orders = serializers.IntegerField()
    delivered_orders = serializers.IntegerField()
    cancelled_orders = serializers.IntegerField()
    total_spent = serializers.FloatField()
    
    class Meta:
        fields = [
            'total_orders',
            'pending_orders',
            'confirmed_orders',
            'preparing_orders',
            'ready_orders',
            'delivered_orders',
            'cancelled_orders',
            'total_spent'
        ]