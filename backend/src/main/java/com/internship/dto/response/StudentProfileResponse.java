package com.internship.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class StudentProfileResponse {

    private Long id;
    private String university;
    private String degree;
    private String major;
    private Integer graduationYear;
    private String bio;
    private String resumeUrl;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
    private String location;
    private List<String> skills;
    private Double gpa;
}
