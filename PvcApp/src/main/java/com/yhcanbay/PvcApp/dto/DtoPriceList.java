package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoPriceList {
    private String value;
    private BigDecimal price;
    private String unit;
    private Long companyUserId;
}
