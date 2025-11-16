from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404


from .models import Hotel, Room, Booking
from .serializers import HotelSerializer, RoomSerializer, BookingSerializer

from datetime import datetime

@api_view(['GET'])
def hotel_list(request):
    """Get all hotels with optional search filters"""
    hotels = Hotel.objects.all()
    
    city = request.query_params.get('city', '')
    check_in = request.query_params.get('check_in', '')
    check_out = request.query_params.get('check_out', '')
    guests = request.query_params.get('guests', '')
    
    if city:
        hotels = hotels.filter(city__icontains=city)
    
    if check_in and check_out:
        available_hotels = []
        for hotel in hotels:
            available_rooms = hotel.rooms.filter(available=True)
            for room in available_rooms:
                conflicting_bookings = Booking.objects.filter(
                    hotel=hotel,
                    room_type=room.room_type,
                    status__in=['pending', 'confirmed'],
                    check_in__lt=check_out,
                    check_out__gt=check_in
                )
                if not conflicting_bookings.exists():
                    available_hotels.append(hotel.id)
                    break
        
        hotels = hotels.filter(id__in=available_hotels)
    
    if guests:
        try:
            guests_count = int(guests)
            hotels = hotels.filter(rooms__capacity__gte=guests_count)
        except ValueError:
            pass
    
        hotels = hotels.distinct()
    
    serializer = HotelSerializer(hotels, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def hotel_detail(request, pk):
    """Get detailed information about a specific hotel"""
    hotel = get_object_or_404(Hotel, pk=pk)
    serializer = HotelSerializer(hotel)
    return Response(serializer.data)

@api_view(['GET'])
def hotel_search(request):
    """Search hotels with advanced filters"""
    hotels = Hotel.objects.all()
    
    city = request.query_params.get('city', '')
    check_in = request.query_params.get('check_in', '')
    check_out = request.query_params.get('check_out', '')
    guests = request.query_params.get('guests', '')
    min_price = request.query_params.get('min_price', '')
    max_price = request.query_params.get('max_price', '')
    amenities = request.query_params.getlist('amenities', [])
    
    if city:
        hotels = hotels.filter(city__icontains=city)
    
    if min_price:
        try:
            min_price = float(min_price)
            hotels = hotels.filter(rooms__price_per_night__gte=min_price)
        except ValueError:
            pass
    
    if max_price:
        try:
            max_price = float(max_price)
            hotels = hotels.filter(rooms__price_per_night__lte=max_price)
        except ValueError:
            pass
    
    if amenities:
        for amenity in amenities:
            hotels = hotels.filter(amenities__contains=[amenity])
    
    if check_in and check_out:
        available_hotels = []
        for hotel in hotels:
            available_rooms = hotel.rooms.filter(available=True)
            for room in available_rooms:
                conflicting_bookings = Booking.objects.filter(
                    hotel=hotel,
                    room_type=room.room_type,
                    status__in=['pending', 'confirmed'],
                    check_in__lt=check_out,
                    check_out__gt=check_in
                )
                if not conflicting_bookings.exists():
                    available_hotels.append(hotel.id)
                    break
        
        hotels = hotels.filter(id__in=available_hotels)
    
    if guests:
        try:
            guests_count = int(guests)
            hotels = hotels.filter(rooms__capacity__gte=guests_count)
        except ValueError:
            pass
    
            hotels = hotels.distinct()
    
    serializer = HotelSerializer(hotels, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def room_list(request, hotel_id):
    """Get all rooms for a specific hotel"""
    rooms = Room.objects.filter(hotel_id=hotel_id, available=True)
    serializer = RoomSerializer(rooms, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def room_detail(request, hotel_id, room_id):
    """Get detailed information about a specific room"""
    room = get_object_or_404(Room, id=room_id, hotel_id=hotel_id)
    serializer = RoomSerializer(room)
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_bookings(request):
    """Get all bookings for the authenticated user"""
    bookings = Booking.objects.filter(user=request.user).order_by('-created_at')
    serializer = BookingSerializer(bookings, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def booking_detail(request, booking_id):
    """Get detailed information about a specific booking"""
    booking = get_object_or_404(Booking, id=booking_id, user=request.user)
    serializer = BookingSerializer(booking)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_booking(request):
    """Create a new booking"""
    print("User authenticated:", request.user.is_authenticated)
    print("User:", request.user.username if request.user.is_authenticated else "Not authenticated")
    print("Creating booking with data:", request.data)
    
    try:
        print("Received booking data:", request.data)
        serializer = BookingSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            booking = serializer.save()
            
            booking.payment_status = 'confirmed'
            booking.status = 'confirmed'
            booking.save()
            
            print("Booking created successfully:", booking.id)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            print("Serializer errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        print("Exception during booking creation:", str(e))
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_booking(request, booking_id):
    """Update a booking (only if it's pending)"""
    booking = get_object_or_404(Booking, id=booking_id, user=request.user)
    
    if booking.status != 'pending':
        return Response(
            {'error': 'Cannot update confirmed or cancelled bookings'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializer = BookingSerializer(booking, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def cancel_booking(request, booking_id):
    """Cancel a booking"""
    booking = get_object_or_404(Booking, id=booking_id, user=request.user)
    
    if booking.status in ['cancelled', 'completed']:
        return Response(
            {'error': 'Booking cannot be cancelled'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    booking.status = 'cancelled'
    booking.save()
    
    serializer = BookingSerializer(booking)
    return Response(serializer.data)

@api_view(['GET'])
def check_availability(request, hotel_id):
    """Check room availability for specific dates"""
    check_in = request.query_params.get('check_in')
    check_out = request.query_params.get('check_out')
    room_type = request.query_params.get('room_type')
    
    if not all([check_in, check_out]):
        return Response(
            {'error': 'Check-in and check-out dates are required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
        check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
    except ValueError:
        return Response(
            {'error': 'Invalid date format. Use YYYY-MM-DD'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    hotel = get_object_or_404(Hotel, pk=hotel_id)
    rooms = hotel.rooms.filter(available=True)
    
    if room_type:
        rooms = rooms.filter(room_type=room_type)
    
    available_rooms = []
    for room in rooms:
        conflicting_bookings = Booking.objects.filter(
            hotel=hotel,
            room_type=room.room_type,
            status__in=['pending', 'confirmed'],
            check_in__lt=check_out_date,
            check_out__gt=check_in_date
        )
        
        if not conflicting_bookings.exists():
            available_rooms.append({
                'room_type': room.room_type,
                'price_per_night': room.price_per_night,
                'capacity': room.capacity,
                'amenities': room.amenities
            })
    
    return Response({
        'hotel_id': hotel_id,
        'check_in': check_in,
        'check_out': check_out,
        'available_rooms': available_rooms,
        'total_available': len(available_rooms)
    })




