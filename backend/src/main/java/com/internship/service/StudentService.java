package com.internship.service;

import com.internship.dto.request.StudentProfileRequest;
import com.internship.dto.response.StudentProfileResponse;

public interface StudentService {
    StudentProfileResponse getProfile(Long userId);
    StudentProfileResponse updateProfile(Long userId, StudentProfileRequest request);
}
