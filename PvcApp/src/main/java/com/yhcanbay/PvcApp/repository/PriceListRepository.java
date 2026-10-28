package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.PriceList;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PriceListRepository extends JpaRepository<PriceList, Long> {
  List<PriceList> findByCompanyUser_CompanyUserId(long owner);

  Optional<PriceList> findByValueAndCompanyUser_CompanyUserId(String value, long owner);
}
