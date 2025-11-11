from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.translation import gettext_lazy as _
from .models import CustomUser

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    # 📋 عرض الحقول في قائمة المستخدمين
    list_display = [
        'username', 
        'email', 
        'full_name', 
        'is_active', 
        'is_staff', 
        'is_superuser',
        'date_joined',
        'last_login'
    ]
    
    # 🔍 حقول البحث
    search_fields = [
        'username', 
        'email', 
        'full_name',
        'activation_code'
    ]
    
    # ⚙️ الفلاتر
    list_filter = [
        'is_active', 
        'is_staff', 
        'is_superuser', 
        'date_joined',
        'groups'
    ]
    
    # 📊 ترتيب العرض
    ordering = ['-date_joined']
    
    # 📄 التجميع في صفحة التعديل
    fieldsets = (
        (None, {
            'fields': ('username', 'password')
        }),
        ('🆔 المعلومات الشخصية', {
            'fields': ('full_name', 'email')
        }),
        ('🔐 الصلاحيات', {
            'fields': (
                'is_active',
                'is_staff', 
                'is_superuser',
            )
        }),
        ('👥 المجموعات والصلاحيات', {
            'fields': (
                'groups', 
                'user_permissions'
            )
        }),
        ('📅 التواريخ والمعلومات الإضافية', {
            'fields': (
                'activation_code',
                'last_login', 
                'date_joined'
            )
        }),
    )
    
    # ➕ حقول إضافة مستخدم جديد
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'username',
                'email',
                'full_name', 
                'password1', 
                'password2',
            ),
        }),
        ('🔐 الصلاحيات (اختياري)', {
            'classes': ('wide', 'collapse'),
            'fields': (
                'is_active',
                'is_staff',
                'is_superuser',
            ),
        }),
    )
    
    # 📋 الحقول التي يمكن تعديلها مباشرة من القائمة
    list_editable = ['is_active', 'is_staff']
    
    # 🔢 عدد العناصر في الصفحة
    list_per_page = 25
    
    # 👀 الحقول للقراءة فقط
    readonly_fields = ['last_login', 'date_joined']
    
    # 🎯 إجراءات مخصصة
    actions = ['activate_users', 'deactivate_users', 'make_staff', 'remove_staff']
    
    def activate_users(self, request, queryset):
        """تفعيل المستخدمين المحددين"""
        updated = queryset.update(is_active=True, activation_code=None)
        self.message_user(request, f'تم تفعيل {updated} مستخدم')
    activate_users.short_description = "✅ تفعيل المستخدمين المحددين"
    
    def deactivate_users(self, request, queryset):
        """تعطيل المستخدمين المحددين"""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'تم تعطيل {updated} مستخدم')
    deactivate_users.short_description = "❌ تعطيل المستخدمين المحددين"
    
    def make_staff(self, request, queryset):
        """منح صلاحيات موظف للمستخدمين المحددين"""
        updated = queryset.update(is_staff=True)
        self.message_user(request, f'تم منح صلاحيات الموظف لـ {updated} مستخدم')
    make_staff.short_description = "👨‍💼 منح صلاحيات موظف"
    
    def remove_staff(self, request, queryset):
        """سحب صلاحيات موظف من المستخدمين المحددين"""
        # منع سحب الصلاحيات من المستخدم الحالي
        if request.user in queryset:
            self.message_user(request, 'لا يمكن سحب صلاحياتك الخاصة!', level='ERROR')
            queryset = queryset.exclude(id=request.user.id)
        
        updated = queryset.update(is_staff=False)
        if updated > 0:
            self.message_user(request, f'تم سحب صلاحيات الموظف من {updated} مستخدم')
    remove_staff.short_description = "🚫 سحب صلاحيات موظف"
    
    # 🎨 تنسيق الحقول في القائمة
    def formatted_date_joined(self, obj):
        return obj.date_joined.strftime("%Y-%m-%d %H:%M")
    formatted_date_joined.short_description = "تاريخ الانضمام"
    formatted_date_joined.admin_order_field = 'date_joined'
    
    def formatted_last_login(self, obj):
        if obj.last_login:
            return obj.last_login.strftime("%Y-%m-%d %H:%M")
        return "لم يسجل دخول"
    formatted_last_login.short_description = "آخر دخول"
    formatted_last_login.admin_order_field = 'last_login'
    
    # 🔒 أمان إضافي
    def get_queryset(self, request):
        """التحكم في البيانات المعروضة"""
        qs = super().get_queryset(request)
        # يمكن إضافة فلترة إضافية هنا إذا لزم الأمر
        return qs
    
    def has_delete_permission(self, request, obj=None):
        """التحكم في صلاحية الحذف"""
        if obj and request.user == obj:
            return False  # لا يمكن للمستخدم حذف نفسه
        return super().has_delete_permission(request, obj)
    
    def save_model(self, request, obj, form, change):
        """التحكم في حفظ النموذج"""
        if not change:  # إذا كان مستخدم جديد
            # يمكن إضافة منطق إضافي هنا
            pass
        super().save_model(request, obj, form, change)

# 🎯 إعدادات إضافية للوحة الإدارة
admin.site.site_header = "نظام إدارة المطعم"  # عنوان لوحة الإدارة
admin.site.site_title = "نظام المطعم"  # عنوان تبويب المتصفح
admin.site.index_title = "مرحباً بك في لوحة التحكم"  # عنوان الصفحة الرئيسية