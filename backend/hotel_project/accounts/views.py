from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.http import JsonResponse
from .serializers import UserRegistrationSerializer, UserLoginSerializer, UserSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """User registration with automatic login"""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        
        login(request, user)
        
        csrf_token = get_token(request)
        
        return Response({
            'user': UserSerializer(user).data,
            'message': 'User registered successfully',
            'csrfToken': csrf_token
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    """User login with session-based authentication"""
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        username = serializer.validated_data['username']
        password = serializer.validated_data['password']
        
        user = authenticate(username=username, password=password)
        
        if user:
            login(request, user)
            
            csrf_token = get_token(request)
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Login successful',
                'csrfToken': csrf_token
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def check_auth(request):
    """Check authentication status using Django sessions"""
    if request.user.is_authenticated:
        serializer = UserSerializer(request.user)
        return Response({
            'authenticated': True,
            'user': serializer.data,
            'session_id': request.session.session_key
        }, status=status.HTTP_200_OK)
    else:
        return Response({
            'authenticated': False,
            'session_id': request.session.session_key
        }, status=status.HTTP_200_OK)



@csrf_exempt
@require_http_methods(["POST"])
def logout_user(request):
    """User logout with proper session and cookie cleanup"""
    try:
        if request.user.is_authenticated:
            logout(request)
        
        request.session.flush()
        
        response = JsonResponse({
            'message': 'Logout successful',
            'session_cleared': True
        }, status=200)
        
       
        response.delete_cookie('sessionid', path='/', domain=None, samesite='Lax')
        
     
        
        
        response['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0'
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        
        return response
        
    except Exception as e:
        return JsonResponse({
            'error': 'Logout failed',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_csrf_token(request):
    """Get CSRF token for form protection (not authentication)"""
    csrf_token = get_token(request)
    return Response({
        'csrfToken': csrf_token,
        'session_id': request.session.session_key,
        'is_authenticated': request.user.is_authenticated
    }, status=status.HTTP_200_OK)
