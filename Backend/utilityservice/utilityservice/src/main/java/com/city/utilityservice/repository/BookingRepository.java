package com.city.utilityservice.repository;

import com.city.utilityservice.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository  extends MongoRepository<Booking, String> {
    List<Booking> findByServiceNameAndPreferredDateAndTimeSlotAndStatus(
            String serviceName,
            LocalDate preferredDate,
            String timeSlot,
            String status

    );
}
