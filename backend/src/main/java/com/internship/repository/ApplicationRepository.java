package com.internship.repository;

import com.internship.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    Page<Application> findByStudentId(Long studentId, Pageable pageable);

    Page<Application> findByInternshipId(Long internshipId, Pageable pageable);

    Page<Application> findByInternshipCompanyId(Long companyId, Pageable pageable);

    Optional<Application> findByStudentIdAndInternshipId(Long studentId, Long internshipId);

    boolean existsByStudentIdAndInternshipId(Long studentId, Long internshipId);

    @Query("SELECT COUNT(a) FROM Application a WHERE a.internship.company.id = :companyId")
    long countByCompanyId(@Param("companyId") Long companyId);

    @Query("SELECT COUNT(a) FROM Application a WHERE a.status = :status")
    long countByStatus(@Param("status") Application.ApplicationStatus status);

    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.student.id = :studentId GROUP BY a.status")
    List<Object[]> countByStatusForStudent(@Param("studentId") Long studentId);

    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.internship.company.id = :companyId GROUP BY a.status")
    List<Object[]> countByStatusForCompany(@Param("companyId") Long companyId);

    long countByStudentId(Long studentId);
}
