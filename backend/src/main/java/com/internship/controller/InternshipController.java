package com.internship.controller;

import com.internship.dto.request.InternshipRequest;
import com.internship.dto.response.*;
import com.internship.entity.Internship;
import com.internship.security.UserPrincipal;
import com.internship.service.InternshipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/internships")
@RequiredArgsConstructor
@Tag(name = "Internships", description = "Internship CRUD, search, and listing")
public class InternshipController {

    private final InternshipService internshipService;

    @GetMapping
    @Operation(summary = "Search/list all active internships")
    public ResponseEntity<ApiResponse<PagedResponse<InternshipResponse>>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) Internship.WorkMode workMode,
            @RequestParam(required = false) Internship.InternshipType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "latest") String sort,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        return ResponseEntity.ok(ApiResponse.success(
                internshipService.search(keyword, location, domain, workMode, type, page, size, sort)));
    }

    @GetMapping("/latest")
    @Operation(summary = "Get 6 latest active internships")
    public ResponseEntity<ApiResponse<List<InternshipResponse>>> getLatest() {
        return ResponseEntity.ok(ApiResponse.success(internshipService.getLatest()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get internship by ID")
    public ResponseEntity<ApiResponse<InternshipResponse>> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        return ResponseEntity.ok(ApiResponse.success(internshipService.getById(id, userId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Post a new internship", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<InternshipResponse>> create(
            @Valid @RequestBody InternshipRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Internship posted successfully",
                        internshipService.create(request, principal.getId())));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Update internship", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<InternshipResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody InternshipRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success("Internship updated",
                internshipService.update(id, request, principal.getId())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('COMPANY') or hasRole('ADMIN')")
    @Operation(summary = "Delete internship", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        internshipService.delete(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Internship deleted", null));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('COMPANY')")
    @Operation(summary = "Get company's own internships", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<PagedResponse<InternshipResponse>>> getMyInternships(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Authentication required"));
        }
        return ResponseEntity.ok(ApiResponse.success(
                internshipService.getByCompany(principal.getId(), page, size)));
    }
}
