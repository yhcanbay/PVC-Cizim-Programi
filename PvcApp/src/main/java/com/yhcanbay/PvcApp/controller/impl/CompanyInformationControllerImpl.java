package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.ICompanyInformationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/company-information")
@RequiredArgsConstructor
public class CompanyInformationControllerImpl {
  private final ICompanyInformationService service;

  @PostMapping("/save")
  public DtoCompanyInformation create(@RequestBody WriteRequests.CompanyInformationCreate d) {
    return service.saveCompanyInformation(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoCompanyInformation update(
      @PathVariable Long id, @RequestBody WriteRequests.CompanyInformationUpdate d) {
    return service.updateCompanyInformation(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    service.deleteCompanyInformation(id);
  }

  @GetMapping("/getAll")
  public List<DtoCompanyInformation> get0() {
    return service.getAllCompanyInformation();
  }
}
