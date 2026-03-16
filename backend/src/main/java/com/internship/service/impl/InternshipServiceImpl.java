package com.internship.service.impl;

import com.internship.dto.request.InternshipRequest;
import com.internship.dto.response.InternshipResponse;
import com.internship.dto.response.PagedResponse;
import com.internship.entity.CompanyProfile;
import com.internship.entity.Internship;
import com.internship.exception.BadRequestException;
import com.internship.exception.ResourceNotFoundException;
import com.internship.repository.ApplicationRepository;
import com.internship.repository.CompanyProfileRepository;
import com.internship.repository.InternshipRepository;
import com.internship.repository.StudentProfileRepository;
import com.internship.service.InternshipService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class InternshipServiceImpl implements InternshipService {

    private final InternshipRepository internshipRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentProfileRepository studentProfileRepository;

    @Override
    public InternshipResponse create(InternshipRequest request, Long companyUserId) {
        CompanyProfile company = companyProfileRepository.findByUserId(companyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));

        Internship internship = Internship.builder()
                .company(company)
                .title(request.getTitle())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .responsibilities(request.getResponsibilities())
                .location(request.getLocation())
                .workMode(request.getWorkMode())
                .type(request.getType())
                .domain(request.getDomain())
                .stipendMin(request.getStipendMin())
                .stipendMax(request.getStipendMax())
                .stipendCurrency(request.getStipendCurrency())
                .durationMonths(request.getDurationMonths())
                .startDate(request.getStartDate())
                .applicationDeadline(request.getApplicationDeadline())
                .openings(request.getOpenings())
                .requiredSkills(request.getRequiredSkills())
                .status(request.getStatus() != null ? request.getStatus() : Internship.Status.ACTIVE)
                .build();

        internship = internshipRepository.save(internship);
        return mapToResponse(internship, null);
    }

    @Override
    public InternshipResponse update(Long id, InternshipRequest request, Long companyUserId) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship", id));

        if (!internship.getCompany().getUser().getId().equals(companyUserId)) {
            throw new BadRequestException("You can only update your own internships");
        }

        internship.setTitle(request.getTitle());
        internship.setDescription(request.getDescription());
        internship.setRequirements(request.getRequirements());
        internship.setResponsibilities(request.getResponsibilities());
        internship.setLocation(request.getLocation());
        internship.setWorkMode(request.getWorkMode());
        internship.setType(request.getType());
        internship.setDomain(request.getDomain());
        internship.setStipendMin(request.getStipendMin());
        internship.setStipendMax(request.getStipendMax());
        internship.setStipendCurrency(request.getStipendCurrency());
        internship.setDurationMonths(request.getDurationMonths());
        internship.setStartDate(request.getStartDate());
        internship.setApplicationDeadline(request.getApplicationDeadline());
        internship.setOpenings(request.getOpenings());
        internship.setRequiredSkills(request.getRequiredSkills());
        if (request.getStatus() != null) internship.setStatus(request.getStatus());

        return mapToResponse(internshipRepository.save(internship), null);
    }

    @Override
    public void delete(Long id, Long companyUserId) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship", id));
        if (!internship.getCompany().getUser().getId().equals(companyUserId)) {
            throw new BadRequestException("You can only delete your own internships");
        }
        internshipRepository.delete(internship);
    }

    @Override
    @Transactional
    public InternshipResponse getById(Long id, Long currentUserId) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship", id));
        internshipRepository.incrementViewCount(id);

        boolean alreadyApplied = false;
        if (currentUserId != null) {
            alreadyApplied = studentProfileRepository.findByUserId(currentUserId)
                    .map(s -> applicationRepository.existsByStudentIdAndInternshipId(s.getId(), id))
                    .orElse(false);
        }
        return mapToResponse(internship, alreadyApplied);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<InternshipResponse> search(String keyword, String location, String domain,
            Internship.WorkMode workMode, Internship.InternshipType type, int page, int size, String sort) {

        Sort sorting = Sort.by(Sort.Direction.DESC, "id");
        if ("stipend".equals(sort)) sorting = Sort.by(Sort.Direction.DESC, "stipendMax");
        if ("views".equals(sort)) sorting = Sort.by(Sort.Direction.DESC, "viewCount");

        Pageable pageable = PageRequest.of(page, size, sorting);
        Page<Internship> results = internshipRepository.searchInternships(
                keyword, location, domain, workMode, type, pageable);

        return PagedResponse.of(results.map(i -> mapToResponse(i, false)));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<InternshipResponse> getByCompany(Long companyUserId, int page, int size) {
        log.info("Getting internships for company user: {}", companyUserId);
        CompanyProfile company = companyProfileRepository.findByUserId(companyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found"));
        log.info("Found company profile: {} with id: {}", company.getCompanyName(), company.getId());
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<Internship> results = internshipRepository.findByCompanyId(company.getId(), pageable);
        log.info("Found {} internships for company", results.getTotalElements());
        return PagedResponse.of(results.map(i -> mapToResponse(i, false)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<InternshipResponse> getLatest() {
        return internshipRepository.findTop6ByStatusOrderByCreatedAtDesc(Internship.Status.ACTIVE)
                .stream().map(i -> mapToResponse(i, false)).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<InternshipResponse> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        return PagedResponse.of(internshipRepository.findAll(pageable).map(i -> mapToResponse(i, false)));
    }

    private InternshipResponse mapToResponse(Internship i, Boolean alreadyApplied) {
        log.debug("Mapping internship: {}", i.getId());
        CompanyProfile c = i.getCompany();
        log.debug("Company for internship {}: {}", i.getId(), c != null ? c.getCompanyName() : "null");
        return InternshipResponse.builder()
                .id(i.getId())
                .title(i.getTitle())
                .description(i.getDescription())
                .requirements(i.getRequirements())
                .responsibilities(i.getResponsibilities())
                .location(i.getLocation())
                .workMode(i.getWorkMode())
                .type(i.getType())
                .domain(i.getDomain())
                .stipendMin(i.getStipendMin())
                .stipendMax(i.getStipendMax())
                .stipendCurrency(i.getStipendCurrency())
                .durationMonths(i.getDurationMonths())
                .startDate(i.getStartDate())
                .applicationDeadline(i.getApplicationDeadline())
                .openings(i.getOpenings())
                .requiredSkills(i.getRequiredSkills())
                .status(i.getStatus())
                .viewCount(i.getViewCount())
                .applicationCount(i.getApplicationCount())
                .createdAt(i.getCreatedAt())
                .companyId(c != null ? c.getId() : null)
                .companyName(c != null ? c.getCompanyName() : null)
                .companyLogo(c != null ? c.getLogoUrl() : null)
                .companyIndustry(c != null ? c.getIndustry() : null)
                .companyCity(c != null ? c.getCity() : null)
                .companyVerificationStatus(c != null && c.getVerificationStatus() != null ? c.getVerificationStatus().name() : "PENDING")
                .alreadyApplied(alreadyApplied != null && alreadyApplied)
                .build();
    }
}
