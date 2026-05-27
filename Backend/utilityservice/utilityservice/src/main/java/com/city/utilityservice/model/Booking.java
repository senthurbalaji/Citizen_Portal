package com.city.utilityservice.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bookings")
public class Booking {

    @Id
    private String id;

    private String serviceName;
    private LocalDate preferredDate;
    private String timeSlot;
    private String serviceLocation;

    private String citizenName;
    private String citizenPhone;

    private String paymentId;
    private Double amount;

    private String status;
    private String assignedTo;

    private LocalDateTime createdAt = LocalDateTime.now();

}
