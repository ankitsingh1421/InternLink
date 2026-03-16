package com.internship.dto.response;

import com.internship.entity.Internship;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InternshipResponse {
    private Long id;
    private String title;
    private String description;
    private String requirements;
    private String responsibilities;
    private String location;
    private Internship.WorkMode workMode;
    private Internship.InternshipType type;
    private String domain;
    private BigDecimal stipendMin;
    private BigDecimal stipendMax;
    private String stipendCurrency;
    private Integer durationMonths;
    private LocalDate startDate;
    private LocalDate applicationDeadline;
    private Integer openings;
    private List<String> requiredSkills;
    private Internship.Status status;
    private Integer viewCount;
    private Integer applicationCount;
    private LocalDateTime createdAt;

    // Company summary
    private Long companyId;
    private String companyName;
    private String companyLogo;
    private String companyIndustry;
    private String companyCity;
    private String companyVerificationStatus;

    // Computed
    private boolean alreadyApplied;
}
