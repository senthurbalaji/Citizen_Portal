package com.citizen.auth_service.service.impl;

import com.citizen.auth_service.dto.*;
import com.citizen.auth_service.entity.Role;
import com.citizen.auth_service.entity.User;
import com.citizen.auth_service.utils.*;
import com.citizen.auth_service.repository.UserRepository;
import com.citizen.auth_service.service.AuthService;
import com.citizen.auth_service.config.JwtUtil;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@org.springframework.transaction.annotation.Transactional
public class AuthServiceImpl implements AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;

	// 🔹 REGISTER
	@Override
	public AuthResponse register(SignupRequest request) {

		// Check if email already exists
		if (userRepository.existsByEmail(request.getEmail())) {
			throw new UserAlreadyExistsException("Email already registered");
		}

		// Check if Aadhaar already exists (only if provided)
		if (request.getAadhaarNumber() != null && !request.getAadhaarNumber().isBlank()) {
			if (userRepository.existsByAadhaarNumber(request.getAadhaarNumber())) {
				throw new UserAlreadyExistsException("Aadhaar already registered");
			}
		}

		// Prepare Aadhaar (Handle null/empty for staff persistence)
		String aadhaar = request.getAadhaarNumber();
		if ((aadhaar == null || aadhaar.isBlank()) && "STAFF".equalsIgnoreCase(request.getRole())) {
			aadhaar = "STAFF-" + request.getEmail(); // Fallback for staff uniqueness
		}

		// Create new user
		User user = User.builder().name(request.getName()).email(request.getEmail())
				.password(passwordEncoder.encode(request.getPassword())).aadhaarNumber(aadhaar)
				.mobileNumber(request.getMobileNumber()).address(request.getAddress())
				// Use role from request if present (for Admin creating Staff), else default to
				// CITIZEN
				.role(request.getRole() != null ? Role.valueOf(request.getRole().toUpperCase()) : Role.CITIZEN)
				.department(request.getDepartment()).jobTitle(request.getJobTitle())
				.build();

		userRepository.save(user);

		// Generate JWT
		String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

		return new AuthResponse(token, user.getRole().name(), user.getId().toString(), user.getName(), user.getEmail());
	}

	// 🔹 LOGIN
	@Override
	public AuthResponse login(LoginRequest request) {

		String identifier = request.getEmail();

		User user = userRepository.findByEmail(identifier)
				.orElseGet(() -> userRepository.findByAadhaarNumber(identifier)
						.orElseThrow(() -> new ResourceNotFoundException("User not found")));

		// Check password
		if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
			throw new InvalidCredentialsException("Invalid email or password");
		}

		// Generate JWT
		String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

		return new AuthResponse(token, user.getRole().name(), user.getId().toString(), user.getName(), user.getEmail());
	}

	@Override
	public void changePassword(ChangePasswordRequest request) {

		// 🔥 Get logged-in email from JWT
		String email = SecurityContextHolder.getContext().getAuthentication().getName();

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
			throw new InvalidCredentialsException("Old password is incorrect");
		}

		user.setPassword(passwordEncoder.encode(request.getNewPassword()));
		userRepository.save(user);
	}

	@Override
	public void forgotPassword(ForgotPasswordRequest request) {

		User user = userRepository.findByEmail(request.getEmail())
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		// Set new password (encode it)
		user.setPassword(passwordEncoder.encode(request.getNewPassword()));

		userRepository.save(user);
	}

	@Override
	public UserProfileResponse getProfile() {

		String email = SecurityContextHolder.getContext().getAuthentication().getName();

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		return new UserProfileResponse(user.getId().toString(), user.getName(), user.getEmail(), user.getMobileNumber(),
				user.getAadhaarNumber(), user.getAddress(), user.getRole().name(), user.getDepartment(),
				user.getJobTitle(), user.isActive(), user.getCreatedAt());
	}

	@Override
	public UserProfileResponse updateProfile(UpdateProfileRequest request) {

		String email = SecurityContextHolder.getContext().getAuthentication().getName();

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		user.setName(request.getName());
		user.setMobileNumber(request.getMobileNumber());
		user.setAddress(request.getAddress());

		userRepository.save(user);

		return new UserProfileResponse(user.getId().toString(), user.getName(), user.getEmail(), user.getMobileNumber(),
				user.getAadhaarNumber(), user.getAddress(), user.getRole().name(), user.getDepartment(),
				user.getJobTitle(), user.isActive(), user.getCreatedAt());
	}

	@Override
	public boolean checkAadhaar(String aadhaarNumber) {
		return userRepository.existsByAadhaarNumber(aadhaarNumber);
	}

	@Override
	public java.util.List<UserProfileResponse> getUsersByRole(com.citizen.auth_service.entity.Role role) {
		java.util.List<User> users = userRepository.findAllByRole(role);
		return users.stream()
				.map(user -> new UserProfileResponse(user.getId().toString(), user.getName(), user.getEmail(),
						user.getMobileNumber(), user.getAadhaarNumber(), user.getAddress(), user.getRole().name(),
						user.getDepartment(),
						user.getJobTitle(), user.isActive(), user.getCreatedAt()))
				.collect(java.util.stream.Collectors.toList());
	}

	@Override
	public UserProfileResponse updateUser(Long id, UpdateProfileRequest request) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

		if (request.getName() != null)
			user.setName(request.getName());
		if (request.getMobileNumber() != null)
			user.setMobileNumber(request.getMobileNumber());
		if (request.getAddress() != null)
			user.setAddress(request.getAddress());
		if (request.getDepartment() != null)
			user.setDepartment(request.getDepartment());
		if (request.getJobTitle() != null)
			user.setJobTitle(request.getJobTitle());
		if (request.getActive() != null)
			user.setActive(request.getActive());

		userRepository.save(user);

		return new UserProfileResponse(user.getId().toString(), user.getName(), user.getEmail(), user.getMobileNumber(),
				user.getAadhaarNumber(), user.getAddress(), user.getRole().name(), user.getDepartment(),
				user.getJobTitle(), user.isActive(), user.getCreatedAt());
	}
}
