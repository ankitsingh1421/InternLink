package com.internship.service.impl;

import com.internship.dto.request.LoginRequest;
import com.internship.dto.request.RegisterRequest;
import com.internship.dto.response.AuthResponse;
import com.internship.dto.response.UserResponse;
import com.internship.entity.CompanyProfile;
import com.internship.entity.StudentProfile;
import com.internship.entity.User;
import com.internship.exception.BadRequestException;
import com.internship.exception.DuplicateResourceException;
import com.internship.exception.ResourceNotFoundException;
import com.internship.repository.CompanyProfileRepository;
import com.internship.repository.StudentProfileRepository;
import com.internship.repository.UserRepository;
import com.internship.security.JwtUtil;
import com.internship.security.UserPrincipal;
import com.internship.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .phone(request.getPhone())
                .enabled(true)
                .build();

        user = userRepository.save(user);

        // Auto-create role-specific profile
        if (request.getRole() == User.Role.STUDENT) {
            StudentProfile profile = StudentProfile.builder().user(user).build();
            studentProfileRepository.save(profile);
        } else if (request.getRole() == User.Role.COMPANY) {
            CompanyProfile profile = CompanyProfile.builder()
                    .user(user)
                    .companyName(request.getFullName())
                    .build();
            companyProfileRepository.save(profile);
        }

        UserPrincipal principal = new UserPrincipal(user);
        return AuthResponse.builder()
                .accessToken(jwtUtil.generateToken(principal))
                .refreshToken(jwtUtil.generateRefreshToken(principal))
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User user = principal.getUser();

        return AuthResponse.builder()
                .accessToken(jwtUtil.generateToken(principal))
                .refreshToken(jwtUtil.generateRefreshToken(principal))
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        String email = jwtUtil.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserPrincipal principal = new UserPrincipal(user);
        if (!jwtUtil.isTokenValid(refreshToken, principal)) {
            throw new BadRequestException("Invalid or expired refresh token");
        }
        return AuthResponse.builder()
                .accessToken(jwtUtil.generateToken(principal))
                .refreshToken(jwtUtil.generateRefreshToken(principal))
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapToUserResponse(user);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .phone(user.getPhone())
                .profilePicture(user.getProfilePicture())
                .enabled(user.isEnabled())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
