package com.yhcanbay.PvcApp.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.yhcanbay.PvcApp.adapter.PvcMeasureAdapter;
import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import com.yhcanbay.PvcApp.model.*;
import com.yhcanbay.PvcApp.model.drawing.Frame;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.repository.PvcMeasureRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PvcMeasureServiceImpl implements IPvcMeasureService {
  private final PvcMeasureRepository measures;
  private final PriceListRepository prices;
  private final CurrentUser current;
  private final Ownership ownership;
  private final DrawingValidator validator;
  private final PvcMeasureAdapter adapter = PvcMeasureAdapter.getInstance();

  private PvcMeasure owned(Long id) {
    return measures
        .findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
        .orElseThrow(ApiException::missing);
  }

  private List<PvcMeasure> ofJob(Long jobId) {
    return measures.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(jobId, current.id());
  }

  @Override
  public DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dto) {
    validator.validate(dto);
    var entity = adapter.createEntity(dto);
    entity.setJob(ownership.job(dto.getJobId()));
    return adapter.toDto(measures.save(entity));
  }

  @Override
  public List<DtoPvcMeasure> getAllPvcMeasures() {
    return measures.findByJob_Customer_CompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  @Override
  public List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId) {
    ownership.job(jobId);
    return ofJob(jobId).stream().map(adapter::toDto).toList();
  }

  @Override
  public void deletePvcMeasure(Long id) {
    measures.delete(owned(id));
  }

  @Override
  public DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dto) {
    var entity = owned(id);
    validator.validate(dto);
    if (dto.getJobId() != null && !dto.getJobId().equals(entity.getJob().getJobId()))
      throw ApiException.invalid();
    adapter.updateEntity(dto, entity);
    return adapter.toDto(measures.save(entity));
  }

  @Override
  public Map<Product, BigDecimal> calculatePvcMeasure(Long id) {
    return materials(owned(id)).asMap();
  }

  private Materials materials(PvcMeasure measure) {
    validator.validate(adapter.toDto(measure));
    try {
      return Frame.measure(measure.getDrawingData());
    } catch (JsonProcessingException e) {
      throw ApiException.invalid();
    }
  }

  @Override
  public DtoJobQuote calculateJobQuote(
      Long jobId, int kdvRate, BigDecimal marble, BigDecimal plaster) {
    var job = ownership.job(jobId);
    checkRate(kdvRate);

    var materials = new Materials();
    for (var measure : ofJob(jobId)) materials.addAll(materials(measure), measure.getQuantity());
    // One assembly kit per ten metres of profile, rounded to whole kits, and one delivery per job.
    materials.add(
        Product.MONTAJ_MALZEMESI,
        materials.profileLength().movePointLeft(1).setScale(0, RoundingMode.HALF_UP));
    materials.addPiece(Product.NAKLIYE);
    addArea(materials, Product.MERMER, marble);
    addArea(materials, Product.SIVA_TAMIRI, plaster);

    var priceList =
        prices.findByCompanyUser_CompanyUserId(current.id()).stream()
            .collect(Collectors.toMap(PriceList::getValue, Function.identity()));
    var rows =
        materials.asMap().entrySet().stream()
            .map(entry -> row(entry.getKey(), entry.getValue(), priceList))
            .toList();
    var customer = job.getCustomer();
    return new DtoJobQuote(
        jobId,
        job.getJobName(),
        customer.getFirstName() + " " + customer.getLastName(),
        LocalDate.now(),
        QuotePricing.KDV_RATES,
        QuotePricing.of(rows, kdvRate));
  }

  private void addArea(Materials materials, Product product, BigDecimal area) {
    if (area == null) return;
    InputChecks.money(area);
    materials.add(product, area);
  }

  /** A product missing from the price list stays on the quote at 0, where the user is warned. */
  private QuotePricing.Row row(
      Product product, BigDecimal quantity, Map<String, PriceList> priceList) {
    var entry = priceList.get(product.name());
    return entry == null
        ? new QuotePricing.Row(product, quantity, product.unit, BigDecimal.ZERO)
        : new QuotePricing.Row(product, quantity, entry.getUnit(), entry.getPrice());
  }

  @Override
  public QuotePricing priceQuote(WriteRequests.QuoteChange change) {
    checkRate(change.kdvRate());
    if (change.items() == null || change.items().size() > Product.values().length)
      throw ApiException.invalid();
    var rows =
        change.items().stream()
            .map(
                item -> {
                  if (item == null || item.productName() == null) throw ApiException.invalid();
                  InputChecks.money(item.quantity());
                  InputChecks.price(item.unitPrice());
                  InputChecks.text(item.unit(), 20, false);
                  return new QuotePricing.Row(
                      item.productName(), item.quantity(), item.unit(), item.unitPrice());
                })
            .toList();
    if (change.total() == null) return QuotePricing.of(rows, change.kdvRate());
    InputChecks.price(change.total());
    return QuotePricing.withTotal(rows, change.kdvRate(), change.total());
  }

  private void checkRate(Integer kdvRate) {
    if (kdvRate == null || !QuotePricing.KDV_RATES.contains(kdvRate)) throw ApiException.invalid();
  }
}
