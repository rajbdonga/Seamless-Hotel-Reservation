from django.db import models
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import datetime, timedelta

class Hotel(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    address = models.CharField(max_length=500)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    website = models.URLField(blank=True, null=True)
    image = models.URLField(blank=True, null=True)

    amenities = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class Room(models.Model):
    ROOM_TYPES = [
        ('Standard', 'Standard'),
        ('Deluxe', 'Deluxe'),
        ('Suite', 'Suite'),
        ('Executive', 'Executive'),
        ('Presidential', 'Presidential'),
    ]
    
    hotel = models.ForeignKey(Hotel, related_name='rooms', on_delete=models.CASCADE)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPES)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)
    capacity = models.IntegerField()
    description = models.TextField()
    amenities = models.JSONField(default=list)
    image = models.URLField(blank=True, null=True)
    available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.hotel.name} - {self.room_type}"

class Booking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='bookings')
    room_type = models.CharField(max_length=20)
    check_in = models.DateField()
    check_out = models.DateField()
    guests = models.IntegerField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    special_requests = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    

    guest_first_name = models.CharField(max_length=100)
    guest_last_name = models.CharField(max_length=100)
    guest_email = models.EmailField()
    guest_phone = models.CharField(max_length=20)
    guest_address = models.TextField()
    guest_city = models.CharField(max_length=100)
    guest_country = models.CharField(max_length=100)
    guest_postal_code = models.CharField(max_length=20, blank=True, null=True)
    

    payment_status = models.CharField(max_length=20, default='pending')
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    card_last_four = models.CharField(max_length=4, blank=True, null=True)
    card_type = models.CharField(max_length=20, blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.hotel.name} ({self.check_in} to {self.check_out})"

    def clean(self):

        if self.check_in and self.check_out:
            if not self.pk and self.check_in < timezone.now().date():
                raise ValidationError("Check-in date cannot be in the past")
            
            if self.check_out <= self.check_in:
                raise ValidationError("Check-out date must be after check-in date")
            
            if self.check_in >= timezone.now().date():
                overlapping_bookings = Booking.objects.filter(
                    hotel=self.hotel,
                    room_type=self.room_type,
                    status__in=['pending', 'confirmed'],
                    check_in__lt=self.check_out,
                    check_out__gt=self.check_in
                )
                
                if self.pk:
                    overlapping_bookings = overlapping_bookings.exclude(pk=self.pk)
                
                if overlapping_bookings.exists():
                    raise ValidationError("This room is not available for the selected dates")
        
        if self.hotel and self.room_type and self.guests:
            try:
                from .models import Room
                room = Room.objects.get(hotel=self.hotel, room_type=self.room_type)
                if self.guests > room.capacity:
                    raise ValidationError(f"This room can accommodate maximum {room.capacity} guests, but you selected {self.guests} guests. Please choose a different room type or reduce the number of guests.")
            except Room.DoesNotExist:
                raise ValidationError("Invalid room type for this hotel")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    @property
    def total_nights(self):
        if self.check_in and self.check_out:
            return (self.check_out - self.check_in).days
        return 0

    @property
    def is_active(self):
        return self.status in ['pending', 'confirmed']


