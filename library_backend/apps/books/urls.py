from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BookViewSet, BookCategoryViewSet

router = DefaultRouter()
router.register('categories', BookCategoryViewSet, basename='book-category')
router.register('', BookViewSet, basename='book')

urlpatterns = [
    path('', include(router.urls)),
]
