from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    """Permission pour les administrateurs uniquement"""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'ADMIN'


class IsLibrarianOrAdmin(permissions.BasePermission):
    """Permission pour les bibliothécaires et administrateurs"""
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['ADMIN', 'LIBRARIAN']
        )