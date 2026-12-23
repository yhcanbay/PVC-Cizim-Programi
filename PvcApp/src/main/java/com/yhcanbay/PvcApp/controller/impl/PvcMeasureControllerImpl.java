package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.model.Product;
import com.yhcanbay.PvcApp.model.QuotePricing;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/rest/pvc-measure")
@RequiredArgsConstructor
public class PvcMeasureControllerImpl {
  private final IPvcMeasureService service;

  @PostMapping("/save")
  public DtoPvcMeasure create(@RequestBody WriteRequests.MeasureCreate d) {
    return service.savePvcMeasure(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoPvcMeasure update(@PathVariable Long id, @RequestBody WriteRequests.MeasureUpdate d) {
    return service.updatePvcMeasure(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    service.deletePvcMeasure(id);
  }

  @GetMapping("/getAll")
  public List<DtoPvcMeasure> get0() {
    return service.getAllPvcMeasures();
  }

  @GetMapping("/getByJobId/{jobId}")
  public List<DtoPvcMeasure> get1(@PathVariable Long jobId) {
    return service.getPvcMeasuresByJobId(jobId);
  }

  @GetMapping("/calculate/{id}")
  public Map<Product, BigDecimal> get2(@PathVariable Long id) {
    return service.calculatePvcMeasure(id);
  }

  @GetMapping("/calculate-job/{jobId}")
  public DtoJobQuote get3(
      @PathVariable Long jobId,
      @RequestParam(defaultValue = "20") int kdvRate,
      @RequestParam(required = false) BigDecimal marble,
      @RequestParam(required = false) BigDecimal plaster) {
    return service.calculateJobQuote(jobId, kdvRate, marble, plaster);
  }

  @PostMapping("/price-quote")
  public QuotePricing priceQuote(@RequestBody WriteRequests.QuoteChange change) {
    return service.priceQuote(change);
  }
}
