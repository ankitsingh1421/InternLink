package com.internship.repository;

import com.internship.entity.Internship;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InternshipRepository extends JpaRepository<Internship, Long>, JpaSpecificationExecutor<Internship> {

    @Query("SELECT i FROM Internship i WHERE i.company.id = :companyId")
    Page<Internship> findByCompanyId(@Param("companyId") Long companyId, Pageable pageable);

    Page<Internship> findByStatus(Internship.Status status, Pageable pageable);

    @Query("""
        SELECT i FROM Internship i
        WHERE i.status = 'ACTIVE'
        AND (:keyword IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
             OR LOWER(i.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
             OR LOWER(i.domain) LIKE LOWER(CONCAT('%', :keyword, '%')))
        AND (:location IS NULL OR LOWER(i.location) LIKE LOWER(CONCAT('%', :location, '%')))
        AND (:domain IS NULL OR LOWER(i.domain) = LOWER(:domain))
        AND (:workMode IS NULL OR i.workMode = :workMode)
        AND (:type IS NULL OR i.type = :type)
        """)
    Page<Internship> searchInternships(
        @Param("keyword") String keyword,
        @Param("location") String location,
        @Param("domain") String domain,
        @Param("workMode") Internship.WorkMode workMode,
        @Param("type") Internship.InternshipType type,
        Pageable pageable
    );

    @Modifying
    @Query("UPDATE Internship i SET i.viewCount = i.viewCount + 1 WHERE i.id = :id")
    void incrementViewCount(@Param("id") Long id);

    @Query("SELECT COUNT(i) FROM Internship i WHERE i.status = 'ACTIVE'")
    long countActiveInternships();

    @Query("SELECT i.domain, COUNT(i) FROM Internship i WHERE i.status = 'ACTIVE' GROUP BY i.domain ORDER BY COUNT(i) DESC")
    List<Object[]> countByDomain();

    List<Internship> findTop6ByStatusOrderByCreatedAtDesc(Internship.Status status);

    long countByCompanyId(Long companyId);

    long countByCompanyIdAndStatus(Long companyId, Internship.Status status);

    @Query("SELECT COALESCE(SUM(i.applicationCount), 0) FROM Internship i WHERE i.company.id = :companyId")
    long sumApplicationsByCompanyId(@Param("companyId") Long companyId);
}
