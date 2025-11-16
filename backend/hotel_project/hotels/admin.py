from django.contrib import admin
from .models import Hotel, Room, Booking

@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'country']
    list_filter = ['city', 'country']
    search_fields = ['name', 'city', 'country']

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['hotel', 'room_type', 'price_per_night', 'capacity', 'description', 'available']
    list_filter = ['hotel', 'room_type', 'available']
    search_fields = ['hotel__name', 'room_type']

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['user', 'hotel', 'room_type', 'check_in', 'check_out', 'guests', 'total_price', 'status']
    list_filter = ['status', 'payment_status', 'check_in', 'check_out']
    search_fields = ['user__username', 'hotel__name', 'guest_first_name', 'guest_last_name']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'check_in'


