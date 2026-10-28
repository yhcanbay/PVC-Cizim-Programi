package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.SavedQuote;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SavedQuoteRepository extends JpaRepository<SavedQuote, Long> {
  @org.springframework.data.jpa.repository.Query(
      "select q from SavedQuote q, Job j where q.savedQuoteId=:id and q.jobId=j.jobId and"
          + " j.customer.companyUser.companyUserId=:owner")
  java.util.Optional<SavedQuote> findOwned(
      @org.springframework.data.repository.query.Param("id") long id,
      @org.springframework.data.repository.query.Param("owner") long owner);

  List<SavedQuote> findByJobIdOrderByCreatedAtDesc(Long jobId);

  List<SavedQuote> findByCustomerId(Long customerId);
}
