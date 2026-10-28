package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "company_information")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CompanyInformation {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long companyInformationId;

  @OneToOne
  @JoinColumn(name = "company_user_id", nullable = false)
  private CompanyUser companyUser;

  private String companyName;

  private String companyPhoneNumber;

  @jakarta.persistence.Column(length = 1000)
  private String companyAddress;
}
