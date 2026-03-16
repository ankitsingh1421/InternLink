package com.internship.service.impl;

import com.internship.dto.request.CompanyProfileRequest;
import com.internship.dto.response.CompanyProfileResponse;
import com.internship.dto.response.CompanyStatsResponse;
import com.internship.entity.CompanyProfile;
import com.internship.entity.Internship;
import com.internship.entity.User;
import com.internship.exception.ResourceNotFoundException;
import com.internship.repository.CompanyProfileRepository;
import com.internship.repository.InternshipRepository;
import com.internship.repository.UserRepository;
import com.internship.service.CompanyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyServiceImpl implements CompanyService {

    private final CompanyProfileRepository companyProfileRepository;
    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;

    @Override
    @Transactional(readOnly = true)
    public CompanyProfileResponse getProfile(Long userId) {
        CompanyProfile profile = companyProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));
        return mapToResponse(profile);
    }

    @Override
    @Transactional
    public CompanyProfileResponse updateProfile(Long userId, CompanyProfileRequest request) {
        CompanyProfile profile = companyProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));

        profile.setCompanyName(request.getCompanyName());
        profile.setDescription(request.getDescription());
        profile.setIndustry(request.getIndustry());
        profile.setCompanySize(request.getCompanySize());
        profile.setWebsiteUrl(request.getWebsiteUrl());
        profile.setAddress(request.getAddress());
        profile.setCity(request.getCity());
        profile.setCountry(request.getCountry());
        profile.setFoundedYear(request.getFoundedYear());

        profile = companyProfileRepository.save(profile);
        return mapToResponse(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyStatsResponse getStats(Long userId) {
        CompanyProfile profile = companyProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));

        long totalInternships = internshipRepository.countByCompanyId(profile.getId());
        long activeInternships = internshipRepository.countByCompanyIdAndStatus(profile.getId(), Internship.Status.ACTIVE);
        long totalApplications = internshipRepository.sumApplicationsByCompanyId(profile.getId());

        return CompanyStatsResponse.builder()
                .totalInternships(totalInternships)
                .activeInternships(activeInternships)
                .totalApplications(totalApplications)
                .build();
    }

    private CompanyProfileResponse mapToResponse(CompanyProfile profile) {
        return CompanyProfileResponse.builder()
                .id(profile.getId())
                .companyName(profile.getCompanyName())
                .description(profile.getDescription())
                .industry(profile.getIndustry())
                .companySize(profile.getCompanySize())
                .websiteUrl(profile.getWebsiteUrl())
                .address(profile.getAddress())
                .city(profile.getCity())
                .country(profile.getCountry())
                .foundedYear(profile.getFoundedYear())
                .logoUrl(profile.getLogoUrl())
                .verificationStatus(profile.getVerificationStatus())
                .build();
    }
}