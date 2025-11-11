"""
واجهة الإدارة لتطبيق الطلبات
"""
from django.contrib import admin
from .models import Order, OrderStatusHistory


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """
    إعدادات واجهة الإدارة للطلبات
    """
    
    list_display = [
        'order_number', 
        'customer_name', 
        'customer_phone', 
        'get_items_count_display', 
        'total_price', 
        'status', 
        'payment_method',
        'user_display',
        'created_at'
    ]
    
    list_filter = [
        'status', 
        'payment_method', 
        'payment_status',
        'is_urgent',
        'created_at',
        'user'
    ]
    
    search_fields = [
        'order_number', 
        'customer_name', 
        'customer_phone', 
        'customer_email',
        'address',
        'user__username',
        'user__email'
    ]
    
    readonly_fields = [
        'order_number',
        'created_at', 
        'updated_at',
        'confirmed_at',
        'prepared_at', 
        'ready_at',
        'delivered_at',
        'display_items',
        'display_user_info'
    ]
    
    fieldsets = (
        ('معلومات الطلب الأساسية', {
            'fields': (
                'order_number', 
                'status', 
                'total_price',
                'delivery_fee',
                'payment_method',
                'payment_status',
                'payment_reference'
            )
        }),
        ('معلومات العميل', {
            'fields': (
                'customer_name', 
                'customer_phone', 
                'customer_email',
                'display_user_info',
                'address', 
                'location_url',
                'special_requests'
            )
        }),
        ('عناصر الطلب', {
            'fields': (
                'display_items',
            )
        }),
        ('معلومات التوصيل', {
            'fields': (
                'delivery_notes',
                'estimated_delivery_time',
                'is_urgent'
            )
        }),
        ('معلومات إضافية', {
            'fields': (
                'user',
                'notes',
                'created_at', 
                'updated_at',
                'confirmed_at',
                'prepared_at',
                'ready_at',
                'delivered_at'
            )
        }),
    )
    
    list_per_page = 20
    date_hierarchy = 'created_at'
    ordering = ['-created_at']
    
    def get_items_count_display(self, obj):
        """
        عرض عدد العناصر في قائمة الإدارة
        """
        return obj.get_items_count()
    get_items_count_display.short_description = 'عدد العناصر'
    get_items_count_display.admin_order_field = 'items'
    
    def user_display(self, obj):
        """
        عرض معلومات المستخدم في قائمة الإدارة
        """
        if obj.user:
            return f"{obj.user.username} ({obj.user.get_full_name()})"
        return "زائر"
    user_display.short_description = 'المستخدم'
    user_display.admin_order_field = 'user'
    
    def display_items(self, obj):
        """
        عرض عناصر الطلب بشكل منسق في صفحة التعديل
        """
        if not obj.items:
            return "لا توجد عناصر"
        
        html = """
        <div style="
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e9ecef;
            direction: rtl;
        ">
            <h4 style="margin: 0 0 15px 0; color: #495057;">عناصر الطلب</h4>
        """
        
        for index, item in enumerate(obj.items, 1):
            name = item.get('name', 'بدون اسم')
            quantity = item.get('quantity', 1)
            price = item.get('price', 0)
            portion = item.get('portionLabel', '')
            is_offer = item.get('isOffer', False)
            
            html += f"""
            <div style="
                background: white;
                padding: 12px;
                margin: 8px 0;
                border-radius: 6px;
                border: 1px solid #dee2e6;
                border-left: 4px solid {'#28a745' if is_offer else '#007bff'};
            ">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="color: #212529;">{index}. {name}</strong>
                        {f'<span style="background: #6c757d; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; margin-right: 8px;">{portion}</span>' if portion else ''}
                        {f'<span style="background: #28a745; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">عرض</span>' if is_offer else ''}
                    </div>
                    <div style="color: #e17055; font-weight: bold;">
                        {quantity} × {price} ج.م
                    </div>
                </div>
            """
            
            # عرض الإضافات إذا وجدت
            extras = item.get('extras', [])
            if extras:
                html += """
                <div style="margin-top: 8px; padding-right: 20px;">
                    <div style="color: #6c757d; font-size: 13px; margin-bottom: 5px;">الإضافات:</div>
                """
                for extra in extras:
                    extra_name = extra.get('name', '')
                    extra_quantity = extra.get('quantity', 1)
                    extra_price = extra.get('price', 0)
                    html += f"""
                    <div style="display: flex; justify-content: space-between; color: #495057; font-size: 13px; margin: 2px 0;">
                        <span>+ {extra_name} × {extra_quantity}</span>
                        <span>{extra_price} ج.م</span>
                    </div>
                    """
                html += "</div>"
            
            html += "</div>"
        
        html += "</div>"
        return html
    
    display_items.short_description = 'عناصر الطلب'
    display_items.allow_tags = True
    
    def display_user_info(self, obj):
        """
        عرض معلومات المستخدم المرتبط
        """
        if not obj.user:
            return "لا يوجد مستخدم مرتبط"
        
        user = obj.user
        html = f"""
        <div style="
            background: #e3f2fd;
            padding: 12px;
            border-radius: 6px;
            border: 1px solid #bbdefb;
            direction: rtl;
        ">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px;">
                <div><strong>اسم المستخدم:</strong> {user.username}</div>
                <div><strong>الاسم الكامل:</strong> {user.get_full_name()}</div>
                <div><strong>البريد الإلكتروني:</strong> {user.email or 'غير محدد'}</div>
                <div><strong>الهاتف:</strong> {user.phone or 'غير محدد'}</div>
                <div><strong>تاريخ الانضمام:</strong> {user.date_joined.strftime('%Y-%m-%d %H:%M')}</div>
                <div><strong>آخر دخول:</strong> {user.last_login.strftime('%Y-%m-%d %H:%M') if user.last_login else 'لم يدخل'}</div>
            </div>
        </div>
        """
        return html
    
    display_user_info.short_description = 'معلومات المستخدم المرتبط'
    display_user_info.allow_tags = True
    
    def has_add_permission(self, request):
        """
        منع إضافة طلبات يدوياً من الإدارة
        """
        return False
    
    def get_queryset(self, request):
        """
        تحسين استعلامات الإدارة
        """
        queryset = super().get_queryset(request)
        return queryset.select_related('user').prefetch_related('status_history')


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    """
    إعدادات واجهة الإدارة لسجل حالات الطلبات
    """
    
    list_display = [
        'order_display',
        'old_status_display',
        'new_status_display', 
        'changed_by_display',
        'changed_at'
    ]
    
    list_filter = [
        'changed_at',
        'new_status',
        'old_status',
        'changed_by'
    ]
    
    search_fields = [
        'order__order_number',
        'changed_by__username',
        'changed_by__email',
        'notes'
    ]
    
    readonly_fields = [
        'order',
        'old_status',
        'new_status',
        'changed_by',
        'changed_at',
        'notes'
    ]
    
    list_per_page = 20
    date_hierarchy = 'changed_at'
    ordering = ['-changed_at']
    
    def order_display(self, obj):
        """
        عرض رقم الطلب
        """
        return obj.order.order_number
    order_display.short_description = 'رقم الطلب'
    order_display.admin_order_field = 'order__order_number'
    
    def old_status_display(self, obj):
        """
        عرض الحالة السابقة
        """
        return obj.get_old_status_display()
    old_status_display.short_description = 'الحالة السابقة'
    
    def new_status_display(self, obj):
        """
        عرض الحالة الجديدة
        """
        return obj.get_new_status_display()
    new_status_display.short_description = 'الحالة الجديدة'
    
    def changed_by_display(self, obj):
        """
        عرض من قام بالتغيير
        """
        if obj.changed_by:
            return f"{obj.changed_by.username} ({obj.changed_by.get_full_name()})"
        return "النظام"
    changed_by_display.short_description = 'تم التغيير بواسطة'
    changed_by_display.admin_order_field = 'changed_by'
    
    def has_add_permission(self, request):
        """
        منع الإضافة يدوياً - السجلات تلقائية
        """
        return False
    
    def has_change_permission(self, request, obj=None):
        """
        منع التعديل - السجلات للقراءة فقط
        """
        return False
    
    def get_queryset(self, request):
        """
        تحسين استعلامات الإدارة
        """
        queryset = super().get_queryset(request)
        return queryset.select_related('order', 'changed_by')