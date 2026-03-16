package com.internship.service;

import com.internship.dto.request.LoginRequest;
import com.internship.dto.request.RegisterRequest;
import com.internship.dto.response.AuthResponse;
import com.internship.dto.response.UserResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(String refreshToken);
    UserResponse getCurrentUser(String email);
}
