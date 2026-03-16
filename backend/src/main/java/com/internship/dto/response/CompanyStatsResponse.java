package com.internship.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CompanyStatsResponse {

    private long totalInternships;
    private long activeInternships;
    private long totalApplications;
}