package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import java.util.List;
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
  public DtoCalculatingResult get2(@PathVariable Long id) {
    return service.calculatePvcMeasure(id);
  }

  @GetMapping("/calculate-job/{jobId}")
  public DtoJobQuote get3(@PathVariable Long jobId) {
    return service.calculateJobQuote(jobId);
  }
}
