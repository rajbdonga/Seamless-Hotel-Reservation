from django.urls import path
from . import views

urlpatterns = [
    # Booking endpoints
    path('', views.create_booking, name='create-booking'),
    path('user/', views.user_bookings, name='user-bookings'),
    path('<int:booking_id>/', views.booking_detail, name='booking-detail'),
    path('<int:booking_id>/update/', views.update_booking, name='update-booking'),
    path('<int:booking_id>/cancel/', views.cancel_booking, name='cancel-booking'),
]
