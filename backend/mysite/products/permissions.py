from rest_framework.permissions import BasePermission


class IsSeller(BasePermission):
    """
    Permission to check if user is a seller.
    """
    message = "You must be a seller to perform this action."

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_seller


class IsSellerOrReadOnly(BasePermission):
    """
    Permission to allow read-only access for all users,
    but only sellers can create/update/delete.
    """
    def has_permission(self, request, view):
        # Read permissions are allowed for any request
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        # Write permissions only for sellers
        return request.user and request.user.is_authenticated and request.user.is_seller

