package com.citizen.auth_service.controller;

import com.citizen.auth_service.dto.AuthResponse;
import com.citizen.auth_service.dto.ChangePasswordRequest;
import com.citizen.auth_service.dto.ForgotPasswordRequest;
import com.citizen.auth_service.dto.LoginRequest;
import com.citizen.auth_service.dto.SignupRequest;
import com.citizen.auth_service.dto.UpdateProfileRequest;
import com.citizen.auth_service.dto.UserProfileResponse;
import com.citizen.auth_service.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Allow React frontend
public class AuthController {

    private final AuthService authService;

    // 🔹 REGISTER
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @RequestBody SignupRequest request) {

        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    // 🔹 LOGIN
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(
            @RequestBody ChangePasswordRequest request) {

        authService.changePassword(request);
        return ResponseEntity.ok("Password changed successfully");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        authService.forgotPassword(request);
        return ResponseEntity.ok("Password reset successfully");
    }

    // Get Profile
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile() {
        return ResponseEntity.ok(authService.getProfile());
    }

    // Update Profile
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @RequestBody UpdateProfileRequest request) {

        return ResponseEntity.ok(authService.updateProfile(request));
    }

    @GetMapping("/check-aadhaar/{aadhaar}")
    public ResponseEntity<Boolean> checkAadhaar(@PathVariable String aadhaar) {
        return ResponseEntity.ok(authService.checkAadhaar(aadhaar));
    }

    @GetMapping("/users/{role}")
    public ResponseEntity<java.util.List<UserProfileResponse>> getUsers(
            @PathVariable com.citizen.auth_service.entity.Role role) {
        return ResponseEntity.ok(authService.getUsersByRole(role));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserProfileResponse> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(authService.updateUser(id, request));
    }
}
