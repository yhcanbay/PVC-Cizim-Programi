package com.yhcanbay.PvcApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.CompanyUser;

@Repository
public interface CompanyUserRepository extends JpaRepository<CompanyUser, Long> {
}
