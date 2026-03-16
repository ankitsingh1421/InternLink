package com.internship.dto.response;

import com.internship.entity.Application;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private Long id;
    private Application.ApplicationStatus status;
    private String coverLetter;
    private String resumeUrl;
    private String companyNote;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;
    private LocalDateTime interviewScheduledAt;

    // Internship summary
    private Long internshipId;
    private String internshipTitle;
    private String companyName;
    private String companyLogo;
    private String location;
    private String workMode;

    // Student summary (for company view)
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentUniversity;
    private String studentMajor;
    private String resumeUrlStudent;
}
