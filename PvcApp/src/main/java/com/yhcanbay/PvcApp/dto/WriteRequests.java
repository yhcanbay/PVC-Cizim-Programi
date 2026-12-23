package com.yhcanbay.PvcApp.dto;

import com.yhcanbay.PvcApp.model.Product;
import java.math.BigDecimal;
import java.util.List;

public final class WriteRequests {
  private WriteRequests() {}

  private static <T> T required(T value) {
    if (value == null) throw com.yhcanbay.PvcApp.security.ApiException.invalid();
    return value;
  }

  public record CustomerCreate(String firstName, String lastName, String phoneNumber) {
    public DtoCustomer dto() {
      return DtoCustomer.builder()
          .firstName(firstName)
          .lastName(lastName)
          .phoneNumber(phoneNumber)
          .build();
    }
  }

  public record CustomerUpdate(String firstName, String lastName, String phoneNumber) {
    public DtoCustomer dto() {
      return DtoCustomer.builder()
          .firstName(firstName)
          .lastName(lastName)
          .phoneNumber(phoneNumber)
          .build();
    }
  }

  public record JobCreate(String jobName, String jobAddress, String stateName, Long customerId) {
    public DtoJob dto() {
      return DtoJob.builder()
          .jobName(jobName)
          .jobAddress(jobAddress)
          .stateName(stateName)
          .customerId(customerId)
          .build();
    }
  }

  public record JobUpdate(String jobName, String jobAddress, String stateName, Long customerId) {
    public DtoJob dto() {
      return DtoJob.builder()
          .jobName(jobName)
          .jobAddress(jobAddress)
          .stateName(stateName)
          .customerId(customerId)
          .build();
    }
  }

  public record CompanyInformationCreate(
      String companyName, String companyPhoneNumber, String companyAddress) {
    public DtoCompanyInformation dto() {
      return DtoCompanyInformation.builder()
          .companyName(companyName)
          .companyPhoneNumber(companyPhoneNumber)
          .companyAddress(companyAddress)
          .build();
    }
  }

  public record CompanyInformationUpdate(
      String companyName, String companyPhoneNumber, String companyAddress) {
    public DtoCompanyInformation dto() {
      return DtoCompanyInformation.builder()
          .companyName(companyName)
          .companyPhoneNumber(companyPhoneNumber)
          .companyAddress(companyAddress)
          .build();
    }
  }

  public record PriceCreate(String value, BigDecimal price, String unit) {
    public DtoPriceList dto() {
      return DtoPriceList.builder().value(value).price(required(price)).unit(unit).build();
    }
  }

  public record PriceUpdate(String value, BigDecimal price, String unit) {
    public DtoPriceList dto() {
      return DtoPriceList.builder().value(value).price(required(price)).unit(unit).build();
    }
  }

  public record QuoteItem(
      Product productName, BigDecimal quantity, String unit, BigDecimal unitPrice) {}

  /** The rows on screen, and the total if the user typed one by hand. */
  public record QuoteChange(List<QuoteItem> items, Integer kdvRate, BigDecimal total) {}

  public record MeasureCreate(
      Long jobId, Integer quantity, Integer en, Integer boy, String drawingData) {
    public DtoPvcMeasure dto() {
      return DtoPvcMeasure.builder()
          .jobId(jobId)
          .quantity(required(quantity))
          .en(required(en))
          .boy(required(boy))
          .drawingData(drawingData)
          .build();
    }
  }

  public record MeasureUpdate(
      Long jobId, Integer quantity, Integer en, Integer boy, String drawingData) {
    public DtoPvcMeasure dto() {
      return DtoPvcMeasure.builder()
          .jobId(jobId)
          .quantity(required(quantity))
          .en(required(en))
          .boy(required(boy))
          .drawingData(drawingData)
          .build();
    }
  }

  public record FinanceCreate(
      com.yhcanbay.PvcApp.entity.FinanceEntryType entryType,
      String category,
      java.math.BigDecimal amount,
      java.time.LocalDate entryDate,
      String description,
      Long jobId) {
    public DtoFinanceEntry dto() {
      return DtoFinanceEntry.builder()
          .entryType(entryType)
          .category(category)
          .amount(amount)
          .entryDate(entryDate)
          .description(description)
          .jobId(jobId)
          .build();
    }
  }

  public record FinanceUpdate(
      com.yhcanbay.PvcApp.entity.FinanceEntryType entryType,
      String category,
      java.math.BigDecimal amount,
      java.time.LocalDate entryDate,
      String description,
      Long jobId) {
    public DtoFinanceEntry dto() {
      return DtoFinanceEntry.builder()
          .entryType(entryType)
          .category(category)
          .amount(amount)
          .entryDate(entryDate)
          .description(description)
          .jobId(jobId)
          .build();
    }
  }
}
