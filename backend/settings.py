"""
إعدادات مشروع Django
"""

from pathlib import Path
import os
from datetime import timedelta
import json
from decimal import Decimal
from django.core.serializers.json import DjangoJSONEncoder

# ===============================================================
# 🏗️ مسارات المشروع
# ===============================================================
BASE_DIR = Path(__file__).resolve().parent.parent

# ===============================================================
# ⚠️ إعدادات الأمان
# ===============================================================
SECRET_KEY = 'django-insecure-emgwjcl=$aoaff_f&n5i$dm#3guflf8n&_(z011*we^f#nulum'
DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '192.168.1.*']  # ✅ تحديث الـ Hosts

# ===============================================================
# 📦 التطبيقات المثبتة
# ===============================================================
INSTALLED_APPS = [
    # التطبيقات الافتراضية
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # مكتبات خارجية
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',

    # التطبيقات الخاصة بالمشروع
    'menu',
    'accounts',
    'orders',
]

# ===============================================================
# 🛡️ Middleware
# ===============================================================
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # ✅ يجب أن يكون أول middleware
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# ===============================================================
# 🗂️ URLs و Templates
# ===============================================================
ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [os.path.join(BASE_DIR, 'templates')],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                'django.template.context_processors.media',  # ✅ إضافة media processor
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'

# ===============================================================
# 🗄️ قاعدة البيانات
# ===============================================================
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# ===============================================================
# 🔐 Validators لكلمات المرور
# ===============================================================
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {
            'min_length': 8,
        }
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# ===============================================================
# 🌐 الإعدادات الدولية
# ===============================================================
LANGUAGE_CODE = 'ar'
TIME_ZONE = 'Africa/Cairo'
USE_I18N = True
USE_L10N = True
USE_TZ = True

# ===============================================================
# 📁 Static & Media
# ===============================================================
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]

MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# ✅ إنشاء المجلدات إذا لم تكن موجودة
os.makedirs(MEDIA_ROOT, exist_ok=True)
os.makedirs(STATIC_ROOT, exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, 'static'), exist_ok=True)

# ===============================================================
# 🔄 CORS
# ===============================================================
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://192.168.1.100:3000",
]

CORS_ALLOW_METHODS = [
    'DELETE',
    'GET',
    'OPTIONS',
    'PATCH',
    'POST',
    'PUT',
]

CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]

# ===============================================================
# 🧑‍💼 نموذج المستخدم المخصص
# ===============================================================
AUTH_USER_MODEL = 'accounts.CustomUser'

# ===============================================================
# 📧 إعدادات البريد الإلكتروني
# ===============================================================
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
EMAIL_HOST = 'localhost'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
DEFAULT_FROM_EMAIL = 'noreply@yourapp.com'

FRONTEND_URL = 'http://localhost:3000'

# ===============================================================
# 🎯 JSON Encoder المخصص لحل مشكلة Decimal
# ===============================================================
class DecimalJSONEncoder(DjangoJSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)

# ===============================================================
# REST Framework + JWT
# ===============================================================
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    'DEFAULT_PARSER_CLASSES': [
        'rest_framework.parsers.JSONParser',
        'rest_framework.parsers.FormParser',
        'rest_framework.parsers.MultiPartParser',
    ],
    'DEFAULT_SCHEMA_CLASS': 'rest_framework.schemas.coreapi.AutoSchema',
    'EXCEPTION_HANDLER': 'rest_framework.views.exception_handler',
    'DEFAULT_VERSIONING_CLASS': 'rest_framework.versioning.NamespaceVersioning',
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUDIENCE': None,
    'ISSUER': None,
    'JWK_URL': None,
    'LEEWAY': 0,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'USER_AUTHENTICATION_RULE': 'rest_framework_simplejwt.authentication.default_user_authentication_rule',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',
    'JTI_CLAIM': 'jti',
    'SLIDING_TOKEN_REFRESH_EXP_CLAIM': 'refresh_exp',
    'SLIDING_TOKEN_LIFETIME': timedelta(minutes=5),
    'SLIDING_TOKEN_REFRESH_LIFETIME': timedelta(days=1),
}

# ===============================================================
# 🏷️ Default primary key field type
# ===============================================================
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# ===============================================================
# 🎯 إعدادات التطبيق الإضافية
# ===============================================================

# إعدادات الجلسة
SESSION_COOKIE_AGE = 1209600  # أسبوعين
SESSION_SAVE_EVERY_REQUEST = True
SESSION_COOKIE_SECURE = False  # True في production
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'

# إعدادات التخزين
FILE_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB
DATA_UPLOAD_MAX_NUMBER_FIELDS = 1000

# إعدادات الأمان للتطوير
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'
CSRF_COOKIE_SECURE = False  # True في production
CSRF_COOKIE_HTTPONLY = True

# ===============================================================
# 🖼️ إعدادات الـ Media الإضافية
# ===============================================================

# إعدادات رفع الملفات
FILE_UPLOAD_PERMISSIONS = 0o644
FILE_UPLOAD_DIRECTORY_PERMISSIONS = 0o755

# الأنواع المسموحة للصور
ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB

# ===============================================================
# 🐛 إعدادات التصحيح (Debugging)
# ===============================================================

# تسجيل الاستعلامات لقاعدة البيانات
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
        'django_server': {
            '()': 'django.utils.log.ServerFormatter',
            'format': '[{server_time}] {message}',
            'style': '{',
        }
    },
    'handlers': {
        'console': {
            'level': 'DEBUG' if DEBUG else 'INFO',
            'class': 'logging.StreamHandler',
            'formatter': 'simple'
        },
        'file': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': os.path.join(BASE_DIR, 'debug.log'),
            'formatter': 'verbose',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['console', 'file'],
            'level': 'INFO',
            'propagate': True,
        },
        'django.db.backends': {
            'level': 'DEBUG' if DEBUG else 'INFO',
            'handlers': ['console'],
            'propagate': False,
        },
        'accounts': {
            'handlers': ['console', 'file'],
            'level': 'DEBUG',
            'propagate': False,
        },
        'orders': {
            'handlers': ['console', 'file'],
            'level': 'DEBUG',
            'propagate': False,
        },
        'menu': {
            'handlers': ['console', 'file'],
            'level': 'DEBUG',
            'propagate': False,
        },
    },
}

# ===============================================================
# 🔧 إعدادات التطوير الإضافية
# ===============================================================

# إعدادات التطوير
if DEBUG:
    # إضافة عناوين إضافية مسموح بها
    ALLOWED_HOSTS.extend(['*'])
    
    # إعدادات الـ CORS للتطوير
    CORS_ALLOW_ALL_ORIGINS = True
    
    # تسجيل استعلامات قاعدة البيانات
    LOGGING['loggers']['django.db.backends']['level'] = 'DEBUG'

# ===============================================================
# 🚀 إعدادات الأداء
# ===============================================================

# إعدادات التخزين المؤقت (لتحسين الأداء)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'unique-snowflake',
    }
}

# إعدادات الجلسات
SESSION_ENGINE = 'django.contrib.sessions.backends.cached_db'

# ===============================================================
# 📊 إعدادات التطبيقات المخصصة
# ===============================================================

# إعدادات تطبيق الحسابات
ACCOUNT_ACTIVATION_DAYS = 7  # عدد أيام صلاحية كود التفعيل

# إعدادات تطبيق الطلبات
ORDER_STATUS_CHOICES = [
    ('pending', 'قيد الانتظار'),
    ('confirmed', 'تم التأكيد'),
    ('preparing', 'قيد التحضير'),
    ('ready', 'جاهز للتسليم'),
    ('delivered', 'تم التسليم'),
    ('cancelled', 'ملغي'),
]

print("=" * 50)
print("✅ تم تحميل إعدادات Django بنجاح!")
print(f"📁 BASE_DIR: {BASE_DIR}")
print(f"📁 MEDIA_ROOT: {MEDIA_ROOT}")
print(f"📁 STATIC_ROOT: {STATIC_ROOT}")
print(f"🌐 ALLOWED_HOSTS: {ALLOWED_HOSTS}")
print(f"🔐 AUTH_USER_MODEL: {AUTH_USER_MODEL}")
print(f"🌍 LANGUAGE_CODE: {LANGUAGE_CODE}")
print(f"⏰ TIME_ZONE: {TIME_ZONE}")
print("=" * 50)