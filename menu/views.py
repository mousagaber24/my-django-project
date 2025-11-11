from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Meal
from .serializers import MealSerializer

# ==============================================================
# ✅ إدارة الوجبات والإضافات (Meals & Addons)
# ==============================================================
class MealViewSet(viewsets.ModelViewSet):
    queryset = Meal.objects.all().order_by('-id')
    serializer_class = MealSerializer
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        """
        فلترة الوجبات حسب التصنيف إذا تم تمرير بارامتر category
        """
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category=category)
        return qs

    def create(self, request, *args, **kwargs):
        """
        إنشاء وجبة/إضافة جديدة - يتطلب صلاحية تسجيل الدخول
        """
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            
            # تحديد رسالة النجاح حسب نوع العنصر
            item_type = "إضافة" if request.data.get('category') == 'addons' else "وجبة"
            
            return Response({
                "success": True,
                "message": f"✅ تم إضافة {item_type} بنجاح!",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        """
        تعديل وجبة/إضافة موجودة
        """
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            
            # تحديد رسالة النجاح حسب نوع العنصر
            item_type = "إضافة" if instance.category == 'addons' else "وجبة"
            
            return Response({
                "success": True,
                "message": f"✏️ تم تعديل {item_type} بنجاح!",
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, *args, **kwargs):
        """
        حذف وجبة/إضافة
        """
        instance = self.get_object()
        
        # تحديد رسالة النجاح حسب نوع العنصر
        item_type = "إضافة" if instance.category == 'addons' else "وجبة"
        
        instance.delete()
        return Response({
            "success": True,
            "message": f"🗑️ تم حذف {item_type} بنجاح"
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def latest(self, request):
        """
        🔹 إرجاع آخر الوجبات (لا يشمل الإضافات)
        """
        meals = Meal.objects.exclude(category='addons').order_by('-id')[:20]
        serializer = self.get_serializer(meals, many=True)
        return Response({
            "success": True,
            "data": serializer.data
        })

    @action(detail=False, methods=['get'])
    def get_addons(self, request):
        """
        🔹 إرجاع جميع الإضافات فقط
        """
        addons = Meal.objects.filter(category='addons').order_by('name')
        serializer = self.get_serializer(addons, many=True)
        return Response({
            "success": True,
            "data": serializer.data
        })

    @action(detail=False, methods=['get'])
    def get_meals(self, request):
        """
        🔹 إرجاع جميع الوجبات فقط (بدون الإضافات)
        """
        meals = Meal.objects.exclude(category='addons').order_by('name')
        serializer = self.get_serializer(meals, many=True)
        return Response({
            "success": True,
            "data": serializer.data
        })

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """
        🔹 إرجاع العناصر مصنفة حسب الفئة
        """
        categories = {
            'offers': Meal.objects.filter(category='offers'),
            'eastern': Meal.objects.filter(category='eastern'),
            'western': Meal.objects.filter(category='western'),
            'addons': Meal.objects.filter(category='addons'),
        }
        
        result = {}
        for category_name, queryset in categories.items():
            serializer = self.get_serializer(queryset, many=True)
            result[category_name] = serializer.data
            
        return Response({
            "success": True,
            "data": result
        })