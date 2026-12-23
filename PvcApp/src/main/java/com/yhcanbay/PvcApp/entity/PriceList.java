package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "price_list")
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class PriceList {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long priceListId;

  @jakarta.persistence.Column(nullable = false)
  private String value;

  @jakarta.persistence.Column(nullable = false, precision = 15, scale = 2)
  private BigDecimal price;

  private String unit;

  @ManyToOne
  @JoinColumn(name = "company_user_id", nullable = false)
  private CompanyUser companyUser;

  public PriceList(String value, BigDecimal price, String unit, CompanyUser user) {
    this.value = value;
    this.price = price;
    this.unit = unit;
    this.companyUser = user;
  }
}
