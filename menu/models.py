
from django.db import models
from django.core.validators import MinValueValidator
from django.conf import settings

class Meal(models.Model):
    CATEGORY_CHOICES = [
        ('offers', 'عروض'),
        ('eastern', 'شرقي'),
        ('western', 'غربي'),
        ('addons', 'إضافات'),
    ]

    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, verbose_name="الفئة")
    name = models.CharField(max_length=200, verbose_name="اسم الوجبة")
    description = models.TextField(blank=True, null=True, verbose_name="الوصف")
    image = models.ImageField(upload_to='meals/', blank=True, null=True, verbose_name="صورة الوجبة")
    price = models.DecimalField(
        max_digits=8, 
        decimal_places=2, 
        validators=[MinValueValidator(0)], 
        null=True, 
        blank=True,
        verbose_name="السعر"
    )

    eastern_sandwich = models.DecimalField(
        max_digits=8, decimal_places=2, blank=True, null=True, verbose_name="سعر ساندويتش"
    )
    eastern_quarter = models.DecimalField(
        max_digits=8, decimal_places=2, blank=True, null=True, verbose_name="سعر ربع"
    )
    eastern_half = models.DecimalField(
        max_digits=8, decimal_places=2, blank=True, null=True, verbose_name="سعر نصف"
    )
    eastern_full = models.DecimalField(
        max_digits=8, decimal_places=2, blank=True, null=True, verbose_name="سعر كامل"
    )

    class Meta:
        verbose_name = "وجبة"
        verbose_name_plural = "الوجبات"

    def __str__(self):
        return f"{self.name} ({self.get_category_display()})"
    


    

   