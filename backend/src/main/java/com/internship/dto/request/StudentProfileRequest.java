package com.internship.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class StudentProfileRequest {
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
