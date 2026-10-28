package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "finance_entry")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class FinanceEntry {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long financeEntryId;

  @ManyToOne
  @JoinColumn(name = "company_user_id", nullable = false)
  private CompanyUser companyUser;

  @ManyToOne
  @JoinColumn(name = "job_id")
  private Job job;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private FinanceEntryType entryType;

  @Column(nullable = false)
  private String category;

  @Column(nullable = false, precision = 14, scale = 2)
  private BigDecimal amount;

  @Column(nullable = false)
  private LocalDate entryDate;

  @jakarta.persistence.Column(length = 2000)
  private String description;
}
