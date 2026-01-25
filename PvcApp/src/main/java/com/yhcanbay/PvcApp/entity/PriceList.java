package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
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
    private String value;

    private float price;

    private String unit;

    @ManyToOne
    @JoinColumn(name = "company_user_id")
    private CompanyUser companyUser;
}
