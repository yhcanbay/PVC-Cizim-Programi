package com.yhcanbay.PvcApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.Job;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
}
