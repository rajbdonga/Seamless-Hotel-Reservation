from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('profile/', views.user_profile, name='profile'),
    path('check-auth/', views.check_auth, name='check_auth'),
    path('logout/', views.logout_user, name='logout'),
    path('csrf-token/', views.get_csrf_token, name='csrf_token'),
]
