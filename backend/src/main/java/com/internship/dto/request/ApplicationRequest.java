package com.internship.dto.request;

import com.internship.entity.Application;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ApplicationRequest {

    @NotNull(message = "Internship ID is required")
    private Long internshipId;

    private String coverLetter;

    private String resumeUrl;
}

@Data
class ApplicationStatusRequest {

    @NotNull(message = "Application status is required")
    private Application.ApplicationStatus status;

    private String companyNote;
}