package com.yhcanbay.PvcApp.seeder;

import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.model.Product;
import com.yhcanbay.PvcApp.repository.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(2)
@RequiredArgsConstructor
public class PriceListSeeder implements CommandLineRunner {
  private final CompanyUserRepository companyUserRepository;
  private final PriceListRepository priceListRepository;

  @Override
  @Transactional
  public void run(String... args) {
    for (var u : companyUserRepository.findAll()) seed(u);
  }

  public void seed(CompanyUser user) {
    if (!priceListRepository.findByCompanyUser_CompanyUserId(user.getCompanyUserId()).isEmpty())
      return;
    priceListRepository.saveAll(
        Arrays.stream(Product.values())
            .map(p -> new PriceList(p.name(), p.startPrice, p.unit, user))
            .toList());
  }
}
