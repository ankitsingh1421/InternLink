package com.internship.controller;

import com.internship.dto.request.CompanyProfileRequest;
import com.internship.dto.response.ApiResponse;
import com.internship.dto.response.CompanyProfileResponse;
import com.internship.dto.response.CompanyStatsResponse;
import com.internship.security.UserPrincipal;
import com.internship.service.CompanyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/company")
@RequiredArgsConstructor
@Tag(name = "Company", description = "Company profile and stats management")
public class CompanyController {

    private final CompanyService companyService;

    @GetMapping("/profile")
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Get company profile", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(companyService.getProfile(principal.getId())));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Update company profile", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> updateProfile(
            @Valid @RequestBody CompanyProfileRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(companyService.updateProfile(principal.getId(), request)));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Get company statistics", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<CompanyStatsResponse>> getStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(companyService.getStats(principal.getId())));
    }
}