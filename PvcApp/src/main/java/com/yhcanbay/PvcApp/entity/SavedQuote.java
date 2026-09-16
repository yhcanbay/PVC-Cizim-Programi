package com.yhcanbay.PvcApp.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "saved_quote")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SavedQuote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long savedQuoteId;

    private Long jobId;

    private Long customerId;

    private String fileName;

    private String filePath;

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
