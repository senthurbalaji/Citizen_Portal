package com.city.paymentservice.controller;

import com.city.paymentservice.model.Payment;
import com.city.paymentservice.service.PaymentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin
public class PaymentController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }
    @PostMapping
    public Payment makePayment(@RequestParam String bookingId,
                               @RequestParam Double amount,
                               @RequestParam String paymentMethod
    ){
        return paymentService.createPayment(bookingId,amount,paymentMethod);
    }
}
