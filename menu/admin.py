# menu/admin.py
from django.contrib import admin
from .models import Meal  # ✅ إزالة Addon

@admin.register(Meal)
class MealAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'is_addon_display']
    list_filter = ['category']
    search_fields = ['name', 'description']
    fieldsets = (
        ('المعلومات الأساسية', {
            'fields': ('category', 'name', 'description', 'image', 'price')
        }),
        ('الأسعار الشرقية', {
            'fields': ('eastern_sandwich', 'eastern_quarter', 'eastern_half', 'eastern_full'),
            'classes': ('collapse',)
        }),
    )
    
    def is_addon_display(self, obj):
        return "نعم" if obj.category == 'addons' else "لا"
    is_addon_display.short_description = 'إضافة'