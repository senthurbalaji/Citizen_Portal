package com.city.paymentservice.service;

import com.city.paymentservice.model.Payment;
import com.city.paymentservice.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }
    
    public Payment createPayment(String bookingId,
                                 Double amount,
                                 String paymentMethod){
        Payment payment = new Payment();
        payment.setBookingId(bookingId);
        payment.setAmount(amount);
        payment.setPaymentStatus("SUCCESS");
        payment.setPaymentMethod(paymentMethod);
        payment.setTransactionId("TXN-" + System.currentTimeMillis());
        payment.setPaidAt(LocalDateTime.now());

        paymentRepository.save(payment);
        return payment;
    }
}
