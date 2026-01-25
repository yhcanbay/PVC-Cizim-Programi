package com.yhcanbay.PvcApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.PriceList;

@Repository
public interface PriceListRepository extends JpaRepository<PriceList, String> {
}
