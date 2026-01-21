package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IJobController;
import com.yhcanbay.PvcApp.dto.DtoJob;
import com.yhcanbay.PvcApp.service.IJobService;

@RestController
@RequestMapping(path = "/job")
public class JobControllerImpl implements IJobController {

    @Autowired
    private IJobService jobService;

    @Override
    public DtoJob saveJob(DtoJob dto) {
        return jobService.saveJob(dto);
    }

    @Override
    public void deleteJob(Long id) {
        jobService.deleteJob(id);
    }

    @Override
    public DtoJob updateJob(Long id, DtoJob dto) {
        return jobService.updateJob(id, dto);
    }

    @Override
    public List<DtoJob> getAllJobs() {
        return jobService.getAllJobs();
    }

    @Override
    public DtoJob getJobById(Long id) {
        return jobService.getJobById(id);
    }

    @Override
    public List<DtoJob> getJobsByJobName(String jobName) {
        return jobService.getJobsByJobName(jobName);
    }

    @Override
    public List<DtoJob> getJobsByCustomerId(Long id) {
        return jobService.getJobsByCustomerId(id);
    }
}
