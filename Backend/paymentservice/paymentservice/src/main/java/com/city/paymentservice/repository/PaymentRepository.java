package com.city.paymentservice.repository;

import com.city.paymentservice.model.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PaymentRepository extends MongoRepository<Payment , String> {
    List<Payment> findByBookingId(String bookingId);
}
