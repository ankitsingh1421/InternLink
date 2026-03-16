package com.internship.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompanyProfileRequest {

    @NotBlank(message = "Company name is required")
    private String companyName;

    private String description;
    private String industry;
    private String companySize;
    private String websiteUrl;
    private String address;
    private String city;
    private String country;
    private Integer foundedYear;
}
