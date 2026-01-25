package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoQuoteItem {
    private String productName;
    private Float quantity;
    private String unit;
    private Float unitPrice;
    private Float totalPrice;
}
