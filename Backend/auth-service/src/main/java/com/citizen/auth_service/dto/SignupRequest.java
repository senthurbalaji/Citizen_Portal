package com.citizen.auth_service.dto;

import lombok.Data;

@Data
public class SignupRequest {
    private String name;
    private String email;
    private String password;
    private String aadhaarNumber;
    private String mobileNumber;
    private String address;
    private String department;
    private String jobTitle;
    private String role; 
}
