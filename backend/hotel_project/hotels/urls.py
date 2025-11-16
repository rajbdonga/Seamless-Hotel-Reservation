from django.urls import path
from . import views

urlpatterns = [
    # Hotel endpoints
    path('', views.hotel_list, name='hotel-list'),
    path('search/', views.hotel_search, name='hotel-search'),
    path('<int:pk>/', views.hotel_detail, name='hotel-detail'),
    
    # Room endpoints
    path('<int:hotel_id>/rooms/', views.room_list, name='room-list'),
    path('<int:hotel_id>/rooms/<int:room_id>/', views.room_detail, name='room-detail'),
    

    
    # Availability check
    path('<int:hotel_id>/availability/', views.check_availability, name='check-availability'),
    

]
