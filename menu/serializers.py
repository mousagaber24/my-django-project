
from rest_framework import serializers
from .models import Meal

class MealSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField(read_only=True)
    is_addon = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Meal
        fields = [
            'id',
            'category',
            'name',
            'description',
            'image',
            'image_url',
            'price',
            'eastern_sandwich',
            'eastern_quarter',
            'eastern_half',
            'eastern_full',
            'is_addon',
        ]

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and hasattr(obj.image, 'url'):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None

    def get_is_addon(self, obj):
        return obj.category == 'addons'