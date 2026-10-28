package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.IMeasureService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/measure")
@RequiredArgsConstructor
public class MeasureControllerImpl {
  private final IMeasureService service;

  @PostMapping("/save")
  public DtoMeasure create(@RequestBody WriteRequests.MeasureCreate d) {
    return service.saveMeasure(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoMeasure update(@PathVariable Long id, @RequestBody WriteRequests.MeasureUpdate d) {
    return service.updateMeasure(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    service.deleteMeasure(id);
  }

  @GetMapping("/getAll")
  public List<DtoMeasure> get0() {
    return service.getAllMeasures();
  }

  @GetMapping("/getByJobId/{jobId}")
  public List<DtoMeasure> get1(@PathVariable Long jobId) {
    return service.getMeasuresByJobId(jobId);
  }
}
