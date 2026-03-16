package com.internship.dto.request;

import com.internship.entity.Internship;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class InternshipRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title must be under 150 characters")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    private String requirements;
    private String responsibilities;

    @NotBlank(message = "Location is required")
    private String location;

    private Internship.WorkMode workMode = Internship.WorkMode.ONSITE;
    private Internship.InternshipType type = Internship.InternshipType.FULL_TIME;

    @NotBlank(message = "Domain is required")
    private String domain;

    @PositiveOrZero
    private BigDecimal stipendMin;

    @PositiveOrZero
    private BigDecimal stipendMax;

    private String stipendCurrency = "INR";

    @Positive(message = "Duration must be positive")
    private Integer durationMonths;

    @Future(message = "Start date must be in the future")
    private LocalDate startDate;

    @Future(message = "Deadline must be in the future")
    private LocalDate applicationDeadline;

    @Positive
    private Integer openings;

    private List<String> requiredSkills;

    private Internship.Status status = Internship.Status.ACTIVE;
}
