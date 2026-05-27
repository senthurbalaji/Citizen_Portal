package com.citizen.auth_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class UserProfileResponse {

    private String id; // Keep as string for React
    private String name;
    private String email;
    private String mobileNumber;
    private String aadhaarNumber;
    private String address;
    private String role;
    private String department;
    private String jobTitle;
    private boolean active;
    private java.time.LocalDateTime joinedDate;
}
