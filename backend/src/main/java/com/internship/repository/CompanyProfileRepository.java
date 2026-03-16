package com.internship.repository;

import com.internship.entity.CompanyProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyProfileRepository extends JpaRepository<CompanyProfile, Long> {
    Optional<CompanyProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    Page<CompanyProfile> findByVerificationStatus(CompanyProfile.VerificationStatus status, Pageable pageable);
}
