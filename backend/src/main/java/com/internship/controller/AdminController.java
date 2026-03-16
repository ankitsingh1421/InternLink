package com.internship.controller;

import com.internship.dto.response.ApiResponse;
import com.internship.entity.CompanyProfile;
import com.internship.repository.*;
import com.internship.exception.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin management endpoints")
public class AdminController {

    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;
    private final ApplicationRepository applicationRepository;
    private final CompanyProfileRepository companyProfileRepository;

    @GetMapping("/stats")
    @Operation(summary = "Get platform statistics", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalStudents", userRepository.countStudents());
        stats.put("totalCompanies", userRepository.countCompanies());
        stats.put("activeInternships", internshipRepository.countActiveInternships());
        stats.put("totalApplications", applicationRepository.count());
        stats.put("pendingApplications", applicationRepository.countByStatus(
                com.internship.entity.Application.ApplicationStatus.APPLIED));
        stats.put("internshipsByDomain", internshipRepository.countByDomain());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    @Operation(summary = "List all users", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<?>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size,
                org.springframework.data.domain.Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(userRepository.findAll(pageable)));
    }

    @PatchMapping("/users/{id}/toggle")
    @Operation(summary = "Enable/disable user account", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<String>> toggleUser(@PathVariable Long id) {
        var user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("User " + (user.isEnabled() ? "enabled" : "disabled"), null));
    }

    @PatchMapping("/companies/{id}/verify")
    @Operation(summary = "Verify or reject a company", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<String>> verifyCompany(
            @PathVariable Long id,
            @RequestParam CompanyProfile.VerificationStatus status) {
        var company = companyProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", id));
        company.setVerificationStatus(status);
        companyProfileRepository.save(company);
        return ResponseEntity.ok(ApiResponse.success("Company status updated to " + status, null));
    }

    @DeleteMapping("/internships/{id}")
    @Operation(summary = "Admin delete internship", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> deleteInternship(@PathVariable Long id) {
        var internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship", id));
        internshipRepository.delete(internship);
        return ResponseEntity.ok(ApiResponse.success("Internship deleted", null));
    }
}
