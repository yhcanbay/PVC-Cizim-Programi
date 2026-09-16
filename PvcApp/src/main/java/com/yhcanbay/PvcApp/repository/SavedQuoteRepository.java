package com.yhcanbay.PvcApp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.SavedQuote;

@Repository
public interface SavedQuoteRepository extends JpaRepository<SavedQuote, Long> {
    List<SavedQuote> findByJobIdOrderByCreatedAtDesc(Long jobId);
}
