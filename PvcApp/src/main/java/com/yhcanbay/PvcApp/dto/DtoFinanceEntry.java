package com.yhcanbay.PvcApp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.yhcanbay.PvcApp.entity.FinanceEntryType;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoFinanceEntry {
    private Long financeEntryId;
    private FinanceEntryType entryType;
    private String category;
    private BigDecimal amount;
    private LocalDate entryDate;
    private String description;
    private Long jobId;
    private String jobName;
    private Long companyUserId;
}
