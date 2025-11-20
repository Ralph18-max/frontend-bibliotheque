from django.urls import path
from .views import login_view, logout_view, current_user_view, RegisterView

urlpatterns = [
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('me/', current_user_view, name='current-user'),
    path('register/', RegisterView.as_view(), name='register'),
]