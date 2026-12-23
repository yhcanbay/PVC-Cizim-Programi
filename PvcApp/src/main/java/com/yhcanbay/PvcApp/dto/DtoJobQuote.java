package com.yhcanbay.PvcApp.dto;

import com.yhcanbay.PvcApp.model.QuotePricing;
import java.time.LocalDate;
import java.util.List;

/** A quote ready to print. kdvRates are the VAT percentages the user can choose from. */
public record DtoJobQuote(
    Long jobId,
    String jobName,
    String customerName,
    LocalDate quoteDate,
    List<Integer> kdvRates,
    QuotePricing pricing) {}
