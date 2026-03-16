package com.internship.dto.response;

import com.internship.entity.CompanyProfile;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CompanyProfileResponse {

    private Long id;
    private String companyName;
    private String description;
    private String industry;
    private String companySize;
    private String websiteUrl;
    private String address;
    private String city;
    private String country;
    private Integer foundedYear;
    private String logoUrl;
    private CompanyProfile.VerificationStatus verificationStatus;
}