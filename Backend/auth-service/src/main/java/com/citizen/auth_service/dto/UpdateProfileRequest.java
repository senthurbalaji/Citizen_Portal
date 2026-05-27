package com.citizen.auth_service.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {

    private String name;
    private String mobileNumber;
    private String address;
    private String department;
    private String jobTitle;
    private Boolean active;
}
