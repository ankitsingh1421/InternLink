package com.internship.service;

import com.internship.dto.request.InternshipRequest;
import com.internship.dto.response.InternshipResponse;
import com.internship.dto.response.PagedResponse;
import com.internship.entity.Internship;

import java.util.List;

public interface InternshipService {
    InternshipResponse create(InternshipRequest request, Long companyUserId);
    InternshipResponse update(Long id, InternshipRequest request, Long companyUserId);
    void delete(Long id, Long companyUserId);
    InternshipResponse getById(Long id, Long currentUserId);
    PagedResponse<InternshipResponse> search(String keyword, String location, String domain,
        Internship.WorkMode workMode, Internship.InternshipType type, int page, int size, String sort);
    PagedResponse<InternshipResponse> getByCompany(Long companyUserId, int page, int size);
    List<InternshipResponse> getLatest();
    PagedResponse<InternshipResponse> getAll(int page, int size);
}
