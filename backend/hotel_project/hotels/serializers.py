from rest_framework import serializers
from .models import Hotel, Room, Booking
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'



class HotelSerializer(serializers.ModelSerializer):
    rooms = RoomSerializer(many=True, read_only=True)
    
    class Meta:
        model = Hotel
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    hotel = HotelSerializer(read_only=True)
    hotel_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'hotel', 'hotel_id', 'room_type', 'check_in', 'check_out',
            'guests', 'total_price', 'special_requests', 'status', 'payment_status',
            'guest_first_name', 'guest_last_name', 'guest_email', 'guest_phone',
            'guest_address', 'guest_city', 'guest_country', 'guest_postal_code',
            'payment_method', 'card_last_four', 'card_type', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'hotel', 'status', 'payment_status', 'created_at', 'updated_at']

    def validate(self, data):
        # Validate dates
        check_in = data.get('check_in')
        check_out = data.get('check_out')
        
        if check_in and check_out:
            from django.utils import timezone
            if check_in < timezone.now().date():
                raise serializers.ValidationError("Check-in date cannot be in the past")
            
            if check_out <= check_in:
                raise serializers.ValidationError("Check-out date must be after check-in date")
        
        # Validate room availability
        hotel_id = data.get('hotel_id')
        room_type = data.get('room_type')
        
        if hotel_id and room_type and check_in and check_out:
            overlapping_bookings = Booking.objects.filter(
                hotel_id=hotel_id,
                room_type=room_type,
                status__in=['pending', 'confirmed'],
                check_in__lt=check_out,
                check_out__gt=check_in
            )
            
            if self.instance:
                overlapping_bookings = overlapping_bookings.exclude(pk=self.instance.pk)
            
            if overlapping_bookings.exists():
                raise serializers.ValidationError("This room is not available for the selected dates")
        
        # Validate total_price if provided
        total_price = data.get('total_price')
        if total_price is not None:
            try:
                total_price = float(total_price)
                if total_price <= 0:
                    raise serializers.ValidationError("Total price must be greater than 0")
            except (ValueError, TypeError):
                raise serializers.ValidationError("Total price must be a valid number")
        
        # Validate room capacity
        guests = data.get('guests')
        if hotel_id and room_type and guests:
            try:
                room = Room.objects.get(hotel_id=hotel_id, room_type=room_type)
                if guests > room.capacity:
                    raise serializers.ValidationError(f"This room can accommodate maximum {room.capacity} guests, but you selected {guests} guests. Please choose a different room type or reduce the number of guests.")
            except Room.DoesNotExist:
                raise serializers.ValidationError("Invalid room type for this hotel")
        
        return data

    def create(self, validated_data):
        # Set the user from the request
        validated_data['user'] = self.context['request'].user
        
        # Calculate total price if not provided
        if 'total_price' not in validated_data or not validated_data['total_price']:
            hotel_id = validated_data.get('hotel_id')
            room_type = validated_data.get('room_type')
            check_in = validated_data.get('check_in')
            check_out = validated_data.get('check_out')
            
            if hotel_id and room_type and check_in and check_out:
                try:
                    room = Room.objects.get(hotel_id=hotel_id, room_type=room_type)
                    nights = (check_out - check_in).days
                    validated_data['total_price'] = room.price_per_night * nights
                except Room.DoesNotExist:
                    raise serializers.ValidationError("Invalid room type for this hotel")
        
        return super().create(validated_data)
