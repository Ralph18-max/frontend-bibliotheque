from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Connexion utilisateur"""
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    user = authenticate(
        username=serializer.validated_data['username'],
        password=serializer.validated_data['password']
    )
    
    if user:
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data
        })
    
    return Response(
        {'error': 'Identifiants incorrects'},
        status=status.HTTP_401_UNAUTHORIZED
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Déconnexion utilisateur"""
    request.user.auth_token.delete()
    return Response({'message': 'Déconnexion réussie'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    """Obtenir l'utilisateur connecté"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class RegisterView(generics.CreateAPIView):
    """Inscription nouvel utilisateur (admin seulement)"""
    serializer_class = RegisterSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        # Vérifier que l'utilisateur est admin
        if self.request.user.role != 'ADMIN':
            raise PermissionError("Seuls les administrateurs peuvent créer des comptes")
        serializer.save()
