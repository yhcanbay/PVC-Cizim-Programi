package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.CompanyInformation;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyInformationRepository extends JpaRepository<CompanyInformation, Long> {
  List<CompanyInformation> findByCompanyUser_CompanyUserId(long owner);

  Optional<CompanyInformation> findByCompanyInformationIdAndCompanyUser_CompanyUserId(
      long id, long owner);
}
