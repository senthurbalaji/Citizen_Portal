package com.citizen.auth_service.service;

import com.citizen.auth_service.dto.LoginRequest;
import com.citizen.auth_service.dto.SignupRequest;
import com.citizen.auth_service.dto.UpdateProfileRequest;
import com.citizen.auth_service.dto.UserProfileResponse;
import com.citizen.auth_service.dto.AuthResponse;
import com.citizen.auth_service.dto.ChangePasswordRequest;
import com.citizen.auth_service.dto.ForgotPasswordRequest;

public interface AuthService {

    AuthResponse register(SignupRequest request);

    AuthResponse login(LoginRequest request);

    void changePassword(ChangePasswordRequest request);

    void forgotPassword(ForgotPasswordRequest request);

    UserProfileResponse getProfile();

    UserProfileResponse updateProfile(UpdateProfileRequest request);

    boolean checkAadhaar(String aadhaarNumber);

    java.util.List<UserProfileResponse> getUsersByRole(com.citizen.auth_service.entity.Role role);

    com.citizen.auth_service.dto.UserProfileResponse updateUser(Long id,
            com.citizen.auth_service.dto.UpdateProfileRequest request);
}
