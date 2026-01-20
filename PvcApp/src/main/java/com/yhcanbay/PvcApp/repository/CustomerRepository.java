package com.yhcanbay.PvcApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.Customer;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
}
