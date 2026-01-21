package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoJob;

public interface IJobService {
    DtoJob saveJob(DtoJob dto);

    void deleteJob(Long id);

    DtoJob updateJob(Long id, DtoJob dto);

    List<DtoJob> getAllJobs();

    DtoJob getJobById(Long id);

    List<DtoJob> getJobsByJobName(String jobName);

    List<DtoJob> getJobsByCustomerId(Long id);
}
