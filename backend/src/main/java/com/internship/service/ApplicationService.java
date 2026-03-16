package com.internship.service;

import com.internship.dto.request.ApplicationRequest;
import com.internship.dto.response.ApplicationResponse;
import com.internship.dto.response.PagedResponse;
import com.internship.entity.Application;

public interface ApplicationService {
    ApplicationResponse apply(ApplicationRequest request, Long studentUserId);
    ApplicationResponse updateStatus(Long applicationId, Application.ApplicationStatus status, String note, Long companyUserId);
    ApplicationResponse withdraw(Long applicationId, Long studentUserId);
    PagedResponse<ApplicationResponse> getStudentApplications(Long studentUserId, int page, int size);
    PagedResponse<ApplicationResponse> getInternshipApplications(Long internshipId, Long companyUserId, int page, int size);
    PagedResponse<ApplicationResponse> getCompanyApplications(Long companyUserId, int page, int size);
    ApplicationResponse getById(Long id, Long userId);
}
