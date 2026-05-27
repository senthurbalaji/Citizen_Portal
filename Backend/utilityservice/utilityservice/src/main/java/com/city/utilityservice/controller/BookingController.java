package com.city.utilityservice.controller;

import com.city.utilityservice.model.Booking;
import com.city.utilityservice.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
        RequestMethod.DELETE, RequestMethod.OPTIONS })
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public Booking createBooking(@RequestBody Booking booking) {
        return bookingService.createBooking(booking);
    }

    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<Booking> assignBooking(@PathVariable String id,
            @RequestParam String staffName) {
        return ResponseEntity.ok(bookingService.assignBooking(id, staffName));
    }

    @PutMapping("/{id}/complete")
    public Booking completeBooking(@PathVariable String id) {
        return bookingService.completeBooking(id);
    }

}
