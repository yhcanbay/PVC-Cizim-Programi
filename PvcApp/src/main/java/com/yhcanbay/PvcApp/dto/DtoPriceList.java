package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoPriceList {
    private String value;
    private float price;
    private String unit;
    private Long companyUserId;
}
