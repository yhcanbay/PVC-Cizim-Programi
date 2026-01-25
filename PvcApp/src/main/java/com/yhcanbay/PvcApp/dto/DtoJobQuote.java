package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoJobQuote {
    private Long jobId;
    private String jobName;
    private String customerName;
    private List<DtoQuoteItem> items;
    private Float subtotal;
    private Float kdvRate;
    private Float kdvAmount;
    private Float total;
    private String quoteDate;
}
