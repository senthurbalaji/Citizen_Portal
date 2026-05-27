package com.city.utilityservice.service;

import com.city.utilityservice.exception.BookingException;
import com.city.utilityservice.model.Booking;
import com.city.utilityservice.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    public Booking createBooking(Booking booking) {
        String statusToCheck = (booking.getPaymentId() != null && !booking.getPaymentId().isEmpty()) ? "PAID"
                : "PENDING";

        List<Booking> existing = bookingRepository
                .findByServiceNameAndPreferredDateAndTimeSlotAndStatus(
                        booking.getServiceName(),
                        booking.getPreferredDate(),
                        booking.getTimeSlot(),
                        "PAID" // Always check against confirmed bookings
                );

        if (!existing.isEmpty()) {
            throw new BookingException("Slot already booked");
        }

        booking.setStatus(statusToCheck);
        return bookingRepository.save(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking assignBooking(String bookingId, String staffName) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingException("Booking not found"));

        if (!"PAID".equals(booking.getStatus()) && !"PENDING".equals(booking.getStatus())) {
            throw new BookingException("Only PAID or PENDING bookings can be assigned");
        }

        booking.setAssignedTo(staffName);
        booking.setStatus("ASSIGNED");

        return bookingRepository.save(booking);
    }

    public Booking completeBooking(String bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingException("Booking not found"));

        if (!"ASSIGNED".equals(booking.getStatus())) {
            throw new BookingException("Only ASSIGNED bookings can be completed");
        }

        booking.setStatus("COMPLETED");

        return bookingRepository.save(booking);
    }

}
