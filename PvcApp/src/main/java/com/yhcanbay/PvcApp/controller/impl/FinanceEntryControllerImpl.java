package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.IFinanceEntryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/finance-entry")
@RequiredArgsConstructor
public class FinanceEntryControllerImpl {
  private final IFinanceEntryService service;

  @PostMapping("/save")
  public DtoFinanceEntry create(@RequestBody WriteRequests.FinanceCreate d) {
    return service.saveFinanceEntry(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoFinanceEntry update(@PathVariable Long id, @RequestBody WriteRequests.FinanceUpdate d) {
    return service.updateFinanceEntry(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    service.deleteFinanceEntry(id);
  }

  @GetMapping("/getAll")
  public List<DtoFinanceEntry> get0() {
    return service.getAllFinanceEntries();
  }

  @GetMapping("/report/year/{year}")
  public DtoFinanceSummary get1(@PathVariable int year) {
    return service.getYearlySummary(year);
  }

  @GetMapping("/report/month/{year}/{month}")
  public DtoFinanceSummary get2(@PathVariable int year, @PathVariable int month) {
    return service.getMonthlySummary(year, month);
  }
}
