"""
library/admin.py
Configuration de l'interface d'administration
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User, Book, BookMainCategory, BookDetailedCategory,
    Loan, Visit, ArchivedBook, ActivityLog, Setting
)

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['user_id', 'username', 'full_name', 'profession', 'is_subscribed', 'status']
    list_filter = ['profession', 'is_subscribed', 'status', 'gender']
    search_fields = ['user_id', 'username', 'first_name', 'last_name', 'phone']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informations bibliothèque', {
            'fields': ('user_id', 'profession', 'gender', 'phone', 'photo')
        }),
        ('Abonnement', {
            'fields': ('is_subscribed', 'subscription_fee', 'subscription_date', 'subscription_expiry')
        }),
    )


@admin.register(BookMainCategory)
class BookMainCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']


@admin.register(BookDetailedCategory)
class BookDetailedCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['book_id', 'title', 'author_last_name', 'main_category', 'available_copies', 'status']
    list_filter = ['main_category', 'detailed_category', 'status']
    search_fields = ['title', 'author_last_name', 'inventory_number']
    readonly_fields = ['book_id']


@admin.register(Loan)
class LoanAdmin(admin.ModelAdmin):
    list_display = ['loan_id', 'user_name', 'book_title', 'borrow_date', 'due_date', 'status']
    list_filter = ['status', 'borrow_date']
    search_fields = ['loan_id', 'user_name', 'book_title']
    readonly_fields = ['loan_id']


@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ['visit_id', 'user_name', 'visit_date', 'visit_time', 'reason']
    list_filter = ['visit_date', 'reason', 'is_subscribed']
    search_fields = ['visit_id', 'user_name']
    readonly_fields = ['visit_id']


@admin.register(ArchivedBook)
class ArchivedBookAdmin(admin.ModelAdmin):
    list_display = ['title', 'author_last_name', 'archived_at', 'archived_by']
    list_filter = ['archived_at']
    search_fields = ['title', 'author_last_name']


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['action_type', 'entity_type', 'user', 'created_at']
    list_filter = ['action_type', 'entity_type', 'created_at']
    readonly_fields = ['user', 'action_type', 'entity_type', 'details', 'created_at']


@admin.register(Setting)
class SettingAdmin(admin.ModelAdmin):
    list_display = ['key', 'value', 'updated_at']