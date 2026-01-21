package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoJob;

public interface IJobController {

    @PostMapping("/save")
    DtoJob saveJob(@RequestBody DtoJob dto);

    @DeleteMapping("/delete/{id}")
    void deleteJob(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoJob updateJob(@PathVariable(name = "id") Long id, @RequestBody DtoJob dto);

    @GetMapping("/getAll")
    List<DtoJob> getAllJobs();

    @GetMapping("/getById/{id}")
    DtoJob getJobById(@PathVariable(name = "id") Long id);

    @GetMapping("/getByJobName/{jobName}")
    List<DtoJob> getJobsByJobName(@PathVariable(name = "jobName") String jobName);

    @GetMapping("/getByCustomerId/{id}")
    List<DtoJob> getJobsByCustomerId(@PathVariable(name = "id") Long id);
}
