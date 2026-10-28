package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;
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

  @jakarta.persistence.Column(nullable = false)
  private Long jobId;

  @jakarta.persistence.Column(nullable = false)
  private Long customerId;

  private String fileName;

  private String filePath;

  @jakarta.persistence.Column(nullable = false, length = 64)
  private String fileSha256;

  private LocalDateTime createdAt;

  private String quoteTitle;

  private BigDecimal subtotal;

  private BigDecimal kdvAmount;

  private BigDecimal total;

  private Boolean includeDrawings;

  private BigDecimal drawingScale;

  private Boolean drawingsOnSeparatePage;

  @jakarta.persistence.Column(length = 2000)
  private String note;
}
