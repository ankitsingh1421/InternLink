package com.internship.service.impl;

import com.internship.dto.request.ApplicationRequest;
import com.internship.dto.response.ApplicationResponse;
import com.internship.dto.response.PagedResponse;
import com.internship.entity.*;
import com.internship.exception.BadRequestException;
import com.internship.exception.ResourceNotFoundException;
import com.internship.repository.*;
import com.internship.service.ApplicationService;
import com.internship.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final InternshipRepository internshipRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final NotificationService notificationService;

    @Override
    public ApplicationResponse apply(ApplicationRequest request, Long studentUserId) {
        StudentProfile student = studentProfileRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        Internship internship = internshipRepository.findById(request.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship", request.getInternshipId()));

        if (internship.getStatus() != Internship.Status.ACTIVE) {
            throw new BadRequestException("This internship is no longer accepting applications");
        }

        if (applicationRepository.existsByStudentIdAndInternshipId(student.getId(), internship.getId())) {
            throw new BadRequestException("You have already applied to this internship");
        }

        Application application = Application.builder()
                .student(student)
                .internship(internship)
                .coverLetter(request.getCoverLetter())
                .resumeUrl(request.getResumeUrl() != null ? request.getResumeUrl() : student.getResumeUrl())
                .status(Application.ApplicationStatus.APPLIED)
                .build();

        application = applicationRepository.save(application);
        internship.setApplicationCount(internship.getApplicationCount() + 1);
        internshipRepository.save(internship);

        // Notify company
        notificationService.createNotification(
                internship.getCompany().getUser(),
                "New Application Received",
                student.getUser().getFullName() + " applied for " + internship.getTitle(),
                Notification.NotificationType.APPLICATION_RECEIVED,
                "/company/applications/" + application.getId()
        );

        return mapToResponse(application);
    }

    @Override
    public ApplicationResponse updateStatus(Long applicationId, Application.ApplicationStatus status,
            String note, Long companyUserId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", applicationId));

        CompanyProfile company = companyProfileRepository.findByUserId(companyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));

        if (!application.getInternship().getCompany().getId().equals(company.getId())) {
            throw new BadRequestException("Not authorized to update this application");
        }

        application.setStatus(status);
        if (note != null) application.setCompanyNote(note);

        application = applicationRepository.save(application);

        // Notify student
        notificationService.createNotification(
                application.getStudent().getUser(),
                "Application Status Updated",
                "Your application for " + application.getInternship().getTitle() + " is now: " + status.name(),
                Notification.NotificationType.APPLICATION_STATUS_CHANGED,
                "/student/applications/" + applicationId
        );

        return mapToResponse(application);
    }

    @Override
    public ApplicationResponse withdraw(Long applicationId, Long studentUserId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", applicationId));

        if (!application.getStudent().getUser().getId().equals(studentUserId)) {
            throw new BadRequestException("Not authorized");
        }

        if (application.getStatus() == Application.ApplicationStatus.OFFERED) {
            throw new BadRequestException("Cannot withdraw an accepted offer");
        }

        application.setStatus(Application.ApplicationStatus.WITHDRAWN);
        return mapToResponse(applicationRepository.save(application));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> getStudentApplications(Long studentUserId, int page, int size) {
        StudentProfile student = studentProfileRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedAt"));
        return PagedResponse.of(applicationRepository.findByStudentId(student.getId(), pageable)
                .map(this::mapToResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> getInternshipApplications(Long internshipId, Long companyUserId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedAt"));
        return PagedResponse.of(applicationRepository.findByInternshipId(internshipId, pageable)
                .map(this::mapToResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> getCompanyApplications(Long companyUserId, int page, int size) {
        CompanyProfile company = companyProfileRepository.findByUserId(companyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedAt"));
        return PagedResponse.of(applicationRepository.findByInternshipCompanyId(company.getId(), pageable)
                .map(this::mapToResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getById(Long id, Long userId) {
        Application app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", id));
        return mapToResponse(app);
    }

    private ApplicationResponse mapToResponse(Application a) {
        Internship i = a.getInternship();
        StudentProfile s = a.getStudent();
        return ApplicationResponse.builder()
                .id(a.getId())
                .status(a.getStatus())
                .coverLetter(a.getCoverLetter())
                .resumeUrl(a.getResumeUrl())
                .companyNote(a.getCompanyNote())
                .appliedAt(a.getAppliedAt())
                .updatedAt(a.getUpdatedAt())
                .interviewScheduledAt(a.getInterviewScheduledAt())
                .internshipId(i.getId())
                .internshipTitle(i.getTitle())
                .companyName(i.getCompany().getCompanyName())
                .companyLogo(i.getCompany().getLogoUrl())
                .location(i.getLocation())
                .workMode(i.getWorkMode().name())
                .studentId(s.getId())
                .studentName(s.getUser().getFullName())
                .studentEmail(s.getUser().getEmail())
                .studentUniversity(s.getUniversity())
                .studentMajor(s.getMajor())
                .resumeUrlStudent(s.getResumeUrl())
                .build();
    }
}
