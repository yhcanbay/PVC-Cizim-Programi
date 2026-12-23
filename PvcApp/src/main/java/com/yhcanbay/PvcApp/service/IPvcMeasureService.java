package com.yhcanbay.PvcApp.service;

import com.yhcanbay.PvcApp.dto.DtoJobQuote;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.dto.WriteRequests;
import com.yhcanbay.PvcApp.model.Product;
import com.yhcanbay.PvcApp.model.QuotePricing;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface IPvcMeasureService {
  DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure);

  List<DtoPvcMeasure> getAllPvcMeasures();

  List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId);

  void deletePvcMeasure(Long id);

  DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure);

  Map<Product, BigDecimal> calculatePvcMeasure(Long id);

  /** Prices the job's saved drawings with the firm's price list. The areas are in m², or null. */
  DtoJobQuote calculateJobQuote(Long jobId, int kdvRate, BigDecimal marble, BigDecimal plaster);

  /** Applies the changes a user made on a quote. Nothing is saved. */
  QuotePricing priceQuote(WriteRequests.QuoteChange change);
}
