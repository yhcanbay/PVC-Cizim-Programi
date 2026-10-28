package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.Customer;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
  List<Customer> findByCompanyUser_CompanyUserId(long owner);

  Optional<Customer> findByCustomerIdAndCompanyUser_CompanyUserId(long id, long owner);

  List<Customer> findByCompanyUser_CompanyUserIdAndFirstNameContainingIgnoreCase(
      long owner, String name);
}
