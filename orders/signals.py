from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from .models import Order, OrderStatusHistory

User = get_user_model()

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