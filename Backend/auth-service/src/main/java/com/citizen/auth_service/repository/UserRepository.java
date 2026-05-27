package com.citizen.auth_service.repository;

import com.citizen.auth_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user by email (for login)
    Optional<User> findByEmail(String email);

    // Find user by Aadhaar number
    Optional<User> findByAadhaarNumber(String aadhaarNumber);

    // Check if email already exists
    boolean existsByEmail(String email);

    // Check if Aadhaar already exists
    boolean existsByAadhaarNumber(String aadhaarNumber);

    // Find users by Role
    java.util.List<User> findAllByRole(com.citizen.auth_service.entity.Role role);
}
