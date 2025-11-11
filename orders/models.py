
from django.db import models
from django.conf import settings
from django.utils import timezone
import random
import string
import uuid


class Order(models.Model):
    """
    نموذج يمثل طلب في النظام
    """
    
    # خيارات حالة الطلب
    STATUS_PENDING = 'pending'
    STATUS_CONFIRMED = 'confirmed'
    STATUS_PREPARING = 'preparing'
    STATUS_READY = 'ready'
    STATUS_DELIVERED = 'delivered'
    STATUS_CANCELLED = 'cancelled'
    
    STATUS_CHOICES = [
        (STATUS_PENDING, 'قيد الانتظار'),
        (STATUS_CONFIRMED, 'تم التأكيد'),
        (STATUS_PREPARING, 'قيد التحضير'),
        (STATUS_READY, 'جاهز للتسليم'),
        (STATUS_DELIVERED, 'تم التسليم'),
        (STATUS_CANCELLED, 'ملغي'),
    ]

    # خيارات طريقة الدفع
    PAYMENT_CASH = 'cash'
    PAYMENT_CARD = 'card'
    PAYMENT_PENDING = 'pending'
    
    PAYMENT_CHOICES = [
        (PAYMENT_CASH, 'كاش'),
        (PAYMENT_CARD, 'بطاقة ائتمان'),
        (PAYMENT_PENDING, 'بانتظار الدفع'),
    ]

    # العلاقات
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,  # ✅ تغيير إلى SET_NULL بدلاً من CASCADE
        related_name='orders',
        verbose_name="المستخدم",
        null=True,
        blank=True,
        help_text="المستخدم المرتبط بالطلب (إذا كان مسجلاً)"
    )

    # معلومات الطلب الأساسية
    order_number = models.CharField(
        max_length=20, 
        unique=True, 
        verbose_name="رقم الطلب",
        help_text="رقم فريد للطلب يتم إنشاؤه تلقائياً"
    )
    
    items = models.JSONField(
        verbose_name="عناصر الطلب", 
        default=list,
        help_text="قائمة العناصر المطلوبة بتفاصيلها"
    )
    
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        verbose_name="السعر الإجمالي",
        help_text="المبلغ الإجمالي للطلب"
    )

    # معلومات العميل
    customer_name = models.CharField(
        max_length=100, 
        verbose_name="اسم العميل", 
        default="عميل",
        help_text="اسم العميل الذي قدم الطلب"
    )
    
    customer_phone = models.CharField(
        max_length=15, 
        verbose_name="هاتف العميل", 
        default="01000000000",
        help_text="رقم هاتف العميل للتواصل"
    )
    
    customer_email = models.EmailField(
        verbose_name="بريد العميل",
        blank=True,
        null=True,
        help_text="البريد الإلكتروني للعميل (اختياري)"
    )

    # معلومات التوصيل
    address = models.TextField(
        verbose_name="العنوان", 
        default="سيتم تحديد العنوان لاحقاً",
        help_text="عنوان توصيل الطلب"
    )
    
    location_url = models.URLField(
        blank=True, 
        null=True, 
        verbose_name="رابط الموقع",
        help_text="رابط موقع التوصيل على الخريطة (اختياري)"
    )
    
    delivery_notes = models.TextField(
        blank=True, 
        null=True, 
        verbose_name="ملاحظات التوصيل",
        help_text="أي ملاحظات إضافية بخصوص التوصيل"
    )

    # معلومات إضافية
    special_requests = models.TextField(
        blank=True, 
        null=True, 
        verbose_name="طلبات خاصة",
        help_text="أي طلبات خاصة من العميل"
    )
    
    notes = models.TextField(
        blank=True, 
        null=True, 
        verbose_name="ملاحظات إضافية",
        help_text="ملاحظات إضافية من الإدارة"
    )

    # حالة الطلب والدفع
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
        verbose_name="حالة الطلب",
        help_text="الحالة الحالية للطلب"
    )
    
    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_CHOICES,
        default=PAYMENT_PENDING,
        verbose_name="طريقة الدفع",
        help_text="طريقة الدفع المختارة"
    )
    
    payment_status = models.BooleanField(
        default=False, 
        verbose_name="حالة الدفع",
        help_text="هل تم الدفع أم لا"
    )
    
    payment_reference = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="رقم المرجع",
        help_text="رقم المرجع في حالة الدفع الإلكتروني"
    )

    # التواريخ والأوقات
    created_at = models.DateTimeField(
        auto_now_add=True, 
        verbose_name="تاريخ الطلب",
        help_text="تاريخ ووقت إنشاء الطلب"
    )
    
    updated_at = models.DateTimeField(
        auto_now=True, 
        verbose_name="تاريخ التحديث",
        help_text="تاريخ ووقت آخر تحديث للطلب"
    )
    
    confirmed_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="تاريخ التأكيد",
        help_text="تاريخ ووقت تأكيد الطلب"
    )
    
    prepared_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="تاريخ التحضير",
        help_text="تاريخ ووقت بدء تحضير الطلب"
    )
    
    ready_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="تاريخ الجاهزية",
        help_text="تاريخ ووقت جاهزية الطلب"
    )
    
    delivered_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="تاريخ التسليم",
        help_text="تاريخ ووقت تسليم الطلب"
    )

    # إعدادات التوصيل
    estimated_delivery_time = models.PositiveIntegerField(
        default=30,
        verbose_name="الوقت المتوقع للتوصيل (دقيقة)",
        help_text="الوقت المتوقع للتوصيل بالدقائق"
    )
    
    is_urgent = models.BooleanField(
        default=False,
        verbose_name="طلب عاجل",
        help_text="هل هذا طلب عاجل؟"
    )
    
    delivery_fee = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=0,
        verbose_name="رسوم التوصيل",
        help_text="رسوم توصيل الطلب"
    )

    class Meta:
        verbose_name = "طلب"
        verbose_name_plural = "الطلبات"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order_number']),
            models.Index(fields=['status']),
            models.Index(fields=['created_at']),
            models.Index(fields=['customer_phone']),
            models.Index(fields=['user', 'created_at']),
        ]
        permissions = [
            ("can_change_status", "يمكنه تغيير حالة الطلب"),
            ("can_view_reports", "يمكنه عرض تقارير الطلبات"),
            ("can_manage_orders", "يمكنه إدارة جميع الطلبات"),
        ]

    def __str__(self):
        return f"طلب {self.order_number} - {self.customer_name}"

    def save(self, *args, **kwargs):
        """
        تجاوز دالة الحفظ لإنشاء رقم طلب فريد تلقائياً
        """
        if not self.order_number:
            self.order_number = self.generate_order_number()
        
        # ✅ ربط المستخدم تلقائياً إذا كان هناك تطابق في البريد أو الهاتف
        if not self.user and (self.customer_email or self.customer_phone):
            self.auto_link_user()
        
        # تحديث التواريخ تلقائياً عند تغيير الحالة
        if self.pk:
            try:
                old_instance = Order.objects.get(pk=self.pk)
                if old_instance.status != self.status:
                    self.update_status_timestamp()
            except Order.DoesNotExist:
                pass
        
        super().save(*args, **kwargs)

    def generate_order_number(self):
        """
        إنشاء رقم طلب فريد
        """
        while True:
            number = 'ORD' + ''.join(random.choices(string.digits, k=8))
            if not Order.objects.filter(order_number=number).exists():
                return number

    def auto_link_user(self):
        """
        ربط الطلب تلقائياً بالمستخدم إذا كان هناك تطابق
        """
        try:
            User = settings.AUTH_USER_MODEL
            user_model = models.get_model('accounts', 'CustomUser')
            
            # البحث عن مستخدم بنفس البريد الإلكتروني
            if self.customer_email:
                user_by_email = user_model.objects.filter(
                    email=self.customer_email, 
                    is_active=True
                ).first()
                if user_by_email:
                    self.user = user_by_email
                    print(f"✅ تم ربط الطلب {self.order_number} بالمستخدم {user_by_email.username} عبر البريد")
                    return
            
            # البحث عن مستخدم بنفس رقم الهاتف
            if self.customer_phone:
                user_by_phone = user_model.objects.filter(
                    phone=self.customer_phone, 
                    is_active=True
                ).first()
                if user_by_phone:
                    self.user = user_by_phone
                    print(f"✅ تم ربط الطلب {self.order_number} بالمستخدم {user_by_phone.username} عبر الهاتف")
                    return
                    
        except Exception as e:
            print(f"⚠️ خطأ في الربط التلقائي: {e}")

    def update_status_timestamp(self):
        """
        تحديث الطوابع الزمنية بناءً على حالة الطلب
        """
        now = timezone.now()
        
        if self.status == self.STATUS_CONFIRMED and not self.confirmed_at:
            self.confirmed_at = now
        elif self.status == self.STATUS_PREPARING and not self.prepared_at:
            self.prepared_at = now
        elif self.status == self.STATUS_READY and not self.ready_at:
            self.ready_at = now
        elif self.status == self.STATUS_DELIVERED and not self.delivered_at:
            self.delivered_at = now

    def get_items_count(self):
        """
        الحصول على عدد العناصر الإجمالي
        """
        if isinstance(self.items, list):
            return sum(item.get('quantity', 1) for item in self.items)
        return 0

    def get_subtotal(self):
        """
        الحصول على المجموع الفرعي (بدون رسوم التوصيل)
        """
        return self.total_price - self.delivery_fee

    def get_final_price(self):
        """
        الحصول على السعر النهائي (بما في ذلك رسوم التوصيل)
        """
        return self.total_price

    def get_status_display_ar(self):
        """
        الحصول على نص الحالة بالعربية
        """
        status_dict = dict(self.STATUS_CHOICES)
        return status_dict.get(self.status, self.status)

    def get_payment_method_display_ar(self):
        """
        الحصول على نص طريقة الدفع بالعربية
        """
        payment_dict = dict(self.PAYMENT_CHOICES)
        return payment_dict.get(self.payment_method, self.payment_method)

    def can_be_cancelled(self):
        """
        التحقق من إمكانية إلغاء الطلب
        """
        cancellable_statuses = [self.STATUS_PENDING, self.STATUS_CONFIRMED]
        return self.status in cancellable_statuses

    @property
    def is_completed(self):
        """
        هل الطلب مكتمل؟
        """
        return self.status == self.STATUS_DELIVERED

    @property
    def is_active(self):
        """
        هل الطلب نشط (لم يتم تسليمه أو إلغاؤه)؟
        """
        active_statuses = [self.STATUS_PENDING, self.STATUS_CONFIRMED, 
                          self.STATUS_PREPARING, self.STATUS_READY]
        return self.status in active_statuses

    @property
    def needs_action(self):
        """
        هل الطلب يحتاج إلى إجراء من الإدارة؟
        """
        return self.status in [self.STATUS_PENDING, self.STATUS_CONFIRMED]

    @classmethod
    def get_status_stats(cls, user=None):
        """
        الحصول على إحصائيات الحالات
        """
        queryset = cls.objects.all()
        if user:
            queryset = queryset.filter(user=user)
        
        return {
            'total': queryset.count(),
            'pending': queryset.filter(status=cls.STATUS_PENDING).count(),
            'confirmed': queryset.filter(status=cls.STATUS_CONFIRMED).count(),
            'preparing': queryset.filter(status=cls.STATUS_PREPARING).count(),
            'ready': queryset.filter(status=cls.STATUS_READY).count(),
            'delivered': queryset.filter(status=cls.STATUS_DELIVERED).count(),
            'cancelled': queryset.filter(status=cls.STATUS_CANCELLED).count(),
        }


# نموذج إضافي لتتبع تاريخ حالة الطلب
class OrderStatusHistory(models.Model):
    """
    نموذج لتتبع تاريخ تغييرات حالة الطلب
    """
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='status_history',
        verbose_name="الطلب"
    )
    
    old_status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        verbose_name="الحالة السابقة"
    )
    
    new_status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        verbose_name="الحالة الجديدة"
    )
    
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name="تم التغيير بواسطة"
    )
    
    changed_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="تاريخ التغيير"
    )
    
    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name="ملاحظات"
    )

    class Meta:
        verbose_name = "سجل حالة الطلب"
        verbose_name_plural = "سجلات حالات الطلبات"
        ordering = ['-changed_at']

    def __str__(self):
        return f"تغيير حالة {self.order.order_number} من {self.old_status} إلى {self.new_status}"

    def get_old_status_display(self):
        """عرض الحالة السابقة"""
        status_dict = dict(Order.STATUS_CHOICES)
        return status_dict.get(self.old_status, self.old_status)
    
    def get_new_status_display(self):
        """عرض الحالة الجديدة"""
        status_dict = dict(Order.STATUS_CHOICES)
        return status_dict.get(self.new_status, self.new_status)


# إشارات (Signals) لإدارة سجل الحالات
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

@receiver(pre_save, sender=Order)
def track_order_status_change(sender, instance, **kwargs):
    """
    تتبع تغييرات حالة الطلب وحفظها في السجل
    """
    if instance.pk:
        try:
            old_instance = Order.objects.get(pk=instance.pk)
            if old_instance.status != instance.status:
                instance._status_changed = True
                instance._old_status = old_instance.status
        except Order.DoesNotExist:
            pass

@receiver(post_save, sender=Order)
def create_status_history(sender, instance, created, **kwargs):
    """
    إنشاء سجل لتغيير حالة الطلب
    """
    if created:
        # سجل للحالة الابتدائية
        OrderStatusHistory.objects.create(
            order=instance,
            old_status='',
            new_status=instance.status,
            notes='إنشاء الطلب'
        )
    elif hasattr(instance, '_status_changed') and instance._status_changed:
        OrderStatusHistory.objects.create(
            order=instance,
            old_status=getattr(instance, '_old_status', ''),
            new_status=instance.status,
            changed_by=getattr(instance, '_changed_by', None),
            notes=f'تم تغيير الحالة من {getattr(instance, "_old_status", "")} إلى {instance.status}'
        )