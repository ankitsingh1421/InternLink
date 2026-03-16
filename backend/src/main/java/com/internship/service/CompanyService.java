package com.internship.service;

import com.internship.dto.request.CompanyProfileRequest;
import com.internship.dto.response.CompanyProfileResponse;
import com.internship.dto.response.CompanyStatsResponse;

public interface CompanyService {

    CompanyProfileResponse getProfile(Long userId);

    CompanyProfileResponse updateProfile(Long userId, CompanyProfileRequest request);

    CompanyStatsResponse getStats(Long userId);
}