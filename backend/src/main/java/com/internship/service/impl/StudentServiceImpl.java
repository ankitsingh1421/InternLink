package com.internship.service.impl;

import com.internship.dto.request.StudentProfileRequest;
import com.internship.dto.response.StudentProfileResponse;
import com.internship.entity.StudentProfile;
import com.internship.exception.ResourceNotFoundException;
import com.internship.repository.StudentProfileRepository;
import com.internship.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private final StudentProfileRepository studentProfileRepository;

    @Override
    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(Long userId) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return mapToResponse(profile);
    }

    @Override
    @Transactional
    public StudentProfileResponse updateProfile(Long userId, StudentProfileRequest request) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        profile.setUniversity(request.getUniversity());
        profile.setDegree(request.getDegree());
        profile.setMajor(request.getMajor());
        profile.setGraduationYear(request.getGraduationYear());
        profile.setBio(request.getBio());
        profile.setResumeUrl(request.getResumeUrl());
        profile.setLinkedinUrl(request.getLinkedinUrl());
        profile.setGithubUrl(request.getGithubUrl());
        profile.setPortfolioUrl(request.getPortfolioUrl());
        profile.setLocation(request.getLocation());
        profile.setSkills(request.getSkills() != null ? request.getSkills() : new ArrayList<>());
        profile.setGpa(request.getGpa());

        return mapToResponse(studentProfileRepository.save(profile));
    }

    private StudentProfileResponse mapToResponse(StudentProfile profile) {
        return StudentProfileResponse.builder()
                .id(profile.getId())
                .university(profile.getUniversity())
                .degree(profile.getDegree())
                .major(profile.getMajor())
                .graduationYear(profile.getGraduationYear())
                .bio(profile.getBio())
                .resumeUrl(profile.getResumeUrl())
                .linkedinUrl(profile.getLinkedinUrl())
                .githubUrl(profile.getGithubUrl())
                .portfolioUrl(profile.getPortfolioUrl())
                .location(profile.getLocation())
                .skills(profile.getSkills())
                .gpa(profile.getGpa())
                .build();
    }
}
