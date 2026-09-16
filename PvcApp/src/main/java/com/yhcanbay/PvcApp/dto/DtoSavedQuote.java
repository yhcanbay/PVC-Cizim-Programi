package com.yhcanbay.PvcApp.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoSavedQuote {

    private Long savedQuoteId;
    private Long jobId;
    private String fileName;
    private LocalDateTime createdAt;
    private String quoteTitle;
    private BigDecimal subtotal;
    private BigDecimal kdvAmount;
    private BigDecimal total;
    private Boolean includeDrawings;
    private BigDecimal drawingScale;
    private Boolean drawingsOnSeparatePage;
    private String note;

}
