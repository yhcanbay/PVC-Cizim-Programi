package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.IPriceListService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/priceList")
@RequiredArgsConstructor
public class PriceListControllerImpl {
  private final IPriceListService service;

  @PostMapping("/save")
  public DtoPriceList create(@RequestBody WriteRequests.PriceCreate d) {
    return service.savePriceList(d.dto());
  }

  @PutMapping("/update/{value}")
  public DtoPriceList update(@PathVariable String value, @RequestBody WriteRequests.PriceUpdate d) {
    return service.updatePriceList(value, d.dto());
  }

  @DeleteMapping("/delete/{value}")
  public void delete(@PathVariable String value) {
    service.deletePriceList(value);
  }

  @GetMapping("/getAll")
  public List<DtoPriceList> get0() {
    return service.getAllPriceLists();
  }
}
