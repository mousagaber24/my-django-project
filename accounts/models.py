
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
import uuid


class CustomUserManager(BaseUserManager):
      
    def create_user(self, username, email=None, password=None, **extra_fields):
        
        if not username:
            raise ValueError("يجب إدخال اسم المستخدم")
        
        if email:
            email = self.normalize_email(email)
        
        
        extra_fields.setdefault('is_active', False)
        
        # إنشاءالمستخدم
        user = self.model(
            username=username,
            email=email,
            **extra_fields
        )
        
       
        user.set_password(password)
        
        
        user.generate_activation_code()
        
        
        user.save(using=self._db)
        
        try:
            user.send_activation_email()
        except Exception as e:
            print(f"⚠️ فشل إرسال بريد التفعيل: {e}")
        
        return user

    def create_superuser(self, username, email=None, password=None, **extra_fields):
        
        # تعيين الصلاحيات الافتراضية لـ superuser
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)  # Superuser مفعل مباشرة
        
        # التحقق من الصلاحيات
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        # إنشاء المستخدم
        user = self.create_user(
            username=username,
            email=email,
            password=password,
            **extra_fields
        )
        
        # Superuser لا يحتاج كود تفعيل
        user.activation_code = None
        user.save(using=self._db)
        
        return user


class CustomUser(AbstractBaseUser, PermissionsMixin):
    
    
    username = models.CharField(
        max_length=150, 
        unique=True,
        verbose_name="اسم المستخدم",
        help_text="اسم المستخدم الفريد للدخول للنظام"
    )
    
    first_name = models.CharField(
        max_length=100, 
        blank=True,
        verbose_name="الاسم الأول",
        help_text="الاسم الأول للمستخدم"
    )
    
    last_name = models.CharField(
        max_length=100, 
        blank=True,
        verbose_name="الاسم الأخير", 
        help_text="الاسم الأخير للمستخدم"
    )
    
    full_name = models.CharField(
        max_length=200, 
        blank=True,
        verbose_name="الاسم الكامل",
        help_text="الاسم الكامل للمستخدم (يتم تعبئته تلقائياً)"
    )
    
    email = models.EmailField(
        blank=True, 
        null=True,
        unique=True,
        verbose_name="البريد الإلكتروني",
        help_text="البريد الإلكتروني للمستخدم (فريد)"
    )
    
    phone = models.CharField(
        max_length=15, 
        blank=True, 
        null=True,
        verbose_name="رقم الهاتف",
        help_text="رقم هاتف المستخدم للتواصل"
    )
    
    address = models.TextField(
        blank=True, 
        null=True,
        verbose_name="العنوان",
        help_text="عنوان السكن للمستخدم"
    )
    
    profile_image = models.ImageField(
        upload_to='profile_images/%Y/%m/%d/',
        blank=True,
        null=True,
        verbose_name="صورة البروفايل",
        help_text="الصورة الشخصية للمستخدم"
    )
    
    is_staff = models.BooleanField(
        default=False,
        verbose_name="موظف",
        help_text="هل المستخدم يمكنه الدخول لوحة الإدارة؟"
    )
    
    is_active = models.BooleanField(
        default=False,
        verbose_name="مفعل",
        help_text="هل الحساب مفعل وقادر على الدخول؟"
    )
    
    date_joined = models.DateTimeField(
        default=timezone.now,
        verbose_name="تاريخ الانضمام",
        help_text="تاريخ ووقت انضمام المستخدم للنظام"
    )
    
    last_login = models.DateTimeField(
        blank=True, 
        null=True,
        verbose_name="آخر تسجيل دخول",
        help_text="تاريخ ووقت آخر دخول للمستخدم"
    )
    
    # كود التفعيل
    activation_code = models.CharField(
        max_length=100, 
        blank=True, 
        null=True,
        verbose_name="كود التفعيل",
        help_text="الكود المستخدم لتفعيل الحساب"
    )
    
    # إعدادات العلاقات (مهم لتجنب التعارض)
    groups = models.ManyToManyField(
        'auth.Group',
        verbose_name='المجموعات',
        blank=True,
        help_text='المجموعات التي ينتمي إليها المستخدم',
        related_name='customuser_groups',
        related_query_name='customuser',
    )
    
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        verbose_name='صلاحيات المستخدم',
        blank=True,
        help_text='الصلاحيات المخصصة لهذا المستخدم',
        related_name='customuser_permissions',
        related_query_name='customuser',
    )

    # تعيين المدير المخصص
    objects = CustomUserManager()

    # حقل الدخول الأساسي
    USERNAME_FIELD = 'username'
    
    # الحقول المطلوبة الإضافية
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = "مستخدم"
        verbose_name_plural = "المستخدمين"
        ordering = ['-date_joined']
        indexes = [
            models.Index(fields=['username']),
            models.Index(fields=['email']),
            models.Index(fields=['phone']),
            models.Index(fields=['date_joined']),
        ]

    def __str__(self):
        """
        تمثيل نصي للمستخدم
        """
        return f"{self.username} - {self.get_full_name()}"

    def save(self, *args, **kwargs):
        """
        تجاوز دالة الحفظ لتنفيذ عمليات قبل الحفظ
        """
        # تحديث الاسم الكامل تلقائياً
        self.update_full_name()
        
        # إنشاء كود التفعيل إذا كان مستخدم جديد
        if not self.pk and not self.activation_code:
            self.generate_activation_code()
        
        super().save(*args, **kwargs)

    def update_full_name(self):
        """
        تحديث الاسم الكامل تلقائياً من الاسم الأول والأخير
        """
        if self.first_name and self.last_name:
            self.full_name = f"{self.first_name} {self.last_name}"
        elif self.first_name:
            self.full_name = self.first_name
        elif self.last_name:
            self.full_name = self.last_name
        else:
            self.full_name = self.username

    def get_full_name(self):
        """
        إرجاع الاسم الكامل للمستخدم
        """
        if self.full_name:
            return self.full_name
        elif self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        else:
            return self.username

    def get_short_name(self):
        """
        إرجاع الاسم المختصر (اسم المستخدم)
        """
        return self.username

    def generate_activation_code(self):
        """
        إنشاء كود تفعيل فريد
        """
        code = str(uuid.uuid4())
        self.activation_code = code
        return code

    def activate(self):
        """
        تفعيل الحساب
        """
        self.is_active = True
        self.activation_code = None
        self.save()

    def send_activation_email(self):
        """
        إرسال كود التفعيل عبر البريد الإلكتروني
        """
        try:
            if not self.email or not self.activation_code:
                print("⚠️ لا يمكن إرسال البريد: إما البريد الإلكتروني أو كود التفعيل مفقود")
                return False

            from django.core.mail import send_mail
            from django.conf import settings
            
            subject = 'تفعيل حسابك في النظام'
            message = f'''
            مرحباً {self.get_full_name()},
            
            كود تفعيل حسابك هو: {self.activation_code}
            
            الرجاء استخدام هذا الكود لتفعيل حسابك.
            
            شكراً لك!
            فريق التطبيق
            '''
            
            # إرسال البريد الإلكتروني
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [self.email],
                fail_silently=False,
            )
            
            # طباعة الكود في الكونسول للاختبار
            print(f"📧 تم إرسال كود التفعيل إلى: {self.email}")
            print(f"🔑 كود التفعيل: {self.activation_code}")
            
            return True
            
        except Exception as e:
            print(f"❌ خطأ في إرسال البريد الإلكتروني: {str(e)}")
            # في حالة الخطأ، اطبع الكود في الكونسول على الأقل
            print(f"🔑 كود التفعيل (للاختبار): {self.activation_code}")
            return False

    @property
    def profile_image_url(self):
        """
        الحصول على رابط صورة البروفايل الكامل
        """
        if self.profile_image and hasattr(self.profile_image, 'url'):
            return self.profile_image.url
        return None

    @property
    def orders_count(self):
        """
        عدد الطلبات المرتبطة بالمستخدم
        """
        try:
            return self.orders.count()
        except:
            return 0

    @property
    def total_spent(self):
        """
        إجمالي المبلغ المنفق من المستخدم
        """
        try:
            from django.db.models import Sum
            total = self.orders.aggregate(total=Sum('total_price'))['total']
            return float(total) if total else 0.0
        except:
            return 0.0

    def get_recent_orders(self, count=5):
        """
        الحصول على أحدث الطلبات
        """
        try:
            return self.orders.all().order_by('-created_at')[:count]
        except:
            return []

    def link_existing_orders(self, phone_number):
        """
        ربط الطلبات القديمة برقم الهاتف
        """
        try:
            from orders.models import Order
            orders_to_link = Order.objects.filter(
                customer_phone=phone_number, 
                user__isnull=True
            )
            
            linked_count = 0
            for order in orders_to_link:
                order.user = self
                order.save()
                linked_count += 1
            
            return linked_count
        except Exception as e:
            print(f"❌ خطأ في ربط الطلبات: {e}")
            return 0