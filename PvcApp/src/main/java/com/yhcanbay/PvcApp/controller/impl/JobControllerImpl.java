package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.IJobService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/job")
@RequiredArgsConstructor
public class JobControllerImpl {
  private final IJobService jobService;

  @PostMapping("/save")
  public DtoJob create(@RequestBody WriteRequests.JobCreate d) {
    return jobService.saveJob(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoJob update(@PathVariable Long id, @RequestBody WriteRequests.JobUpdate d) {
    return jobService.updateJob(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    jobService.deleteJob(id);
  }

  @GetMapping("/getAll")
  public List<DtoJob> get0() {
    return jobService.getAllJobs();
  }

  @GetMapping("/getById/{id}")
  public DtoJob get1(@PathVariable Long id) {
    return jobService.getJobById(id);
  }

  @GetMapping("/getByJobName/{jobName}")
  public List<DtoJob> get2(@PathVariable String jobName) {
    return jobService.getJobsByJobName(jobName);
  }

  @GetMapping("/getByCustomerId/{id}")
  public List<DtoJob> get3(@PathVariable Long id) {
    return jobService.getJobsByCustomerId(id);
  }
}
