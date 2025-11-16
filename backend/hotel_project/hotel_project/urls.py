
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/hotels/', include('hotels.urls')),
    path('api/bookings/', include('hotels.booking_urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
