package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoJob;
import com.yhcanbay.PvcApp.entity.Job;

public class JobAdapter implements IBasicAdapter<Job, DtoJob> {

    private static volatile JobAdapter instance;

    public static JobAdapter getInstance() {
        if (instance == null) {
            synchronized (JobAdapter.class) {
                if (instance == null) {
                    instance = new JobAdapter();
                }
            }
        }
        return instance;
    }

    private JobAdapter() {
    }

    @Override
    public DtoJob toDto(Job entity) {
        if (entity == null) {
            return null;
        }
        return DtoJob.builder()
                .jobId(entity.getJobId())
                .jobName(entity.getJobName())
                .jobAddress(entity.getJobAddress())
                .status(entity.getStatus())
                .customerId(entity.getCustomer() != null ? entity.getCustomer().getCustomerId() : null)
                .build();
    }

    @Override
    public Job createEntity(DtoJob dto) {
        if (dto == null) {
            return null;
        }
        return Job.builder()
                .jobName(dto.getJobName())
                .jobAddress(dto.getJobAddress())
                .status(dto.getStatus())
                .build();
    }

    @Override
    public void updateEntity(DtoJob dto, Job entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getJobName()).ifPresent(entity::setJobName);
        Optional.ofNullable(dto.getJobAddress()).ifPresent(entity::setJobAddress);
        Optional.ofNullable(dto.getStatus()).ifPresent(entity::setStatus);
    }
}
