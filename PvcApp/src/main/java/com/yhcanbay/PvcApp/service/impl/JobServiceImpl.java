package com.yhcanbay.PvcApp.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.yhcanbay.PvcApp.adapter.JobAdapter;
import com.yhcanbay.PvcApp.dto.DtoJob;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.repository.CustomerRepository;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.StateRepository;
import com.yhcanbay.PvcApp.service.IJobService;

@Service
public class JobServiceImpl implements IJobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private StateRepository stateRepository;

    private final JobAdapter adapter = JobAdapter.getInstance();

    @Override
    public DtoJob saveJob(DtoJob dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoJob cannot be null");
        }
        Job entity = adapter.createEntity(dto);

        if (dto.getCustomerId() != null) {
            customerRepository.findById(dto.getCustomerId())
                    .ifPresent(entity::setCustomer);
        }

        if (dto.getStateName() != null) {
            stateRepository.findById(dto.getStateName())
                    .ifPresent(entity::setState);
        }

        Job savedEntity = jobRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public void deleteJob(Long id) {
        jobRepository.deleteById(id);
    }

    @Override
    public DtoJob updateJob(Long id, DtoJob dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoJob cannot be null");
        }
        Optional<Job> optional = jobRepository.findById(id);
        if (optional.isPresent()) {
            Job entity = optional.get();
            adapter.updateEntity(dto, entity);

            if (dto.getStateName() != null) {
                stateRepository.findById(dto.getStateName())
                        .ifPresent(entity::setState);
            }

            Job updatedEntity = jobRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }

    @Override
    public List<DtoJob> getAllJobs() {
        List<Job> entities = jobRepository.findAll();
        List<DtoJob> dtos = new ArrayList<>();
        for (Job entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }

    @Override
    public DtoJob getJobById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException();
        }

        Optional<Job> optional = jobRepository.findById(id);

        if (optional.isEmpty()) {
            throw new IllegalArgumentException();
        }

        Job job = optional.get();

        return adapter.toDto(job);
    }

    @Override
    public List<DtoJob> getJobsByJobName(String jobName) {

        List<Job> jobs = jobRepository.findByJobNameContainingIgnoreCase(jobName);

        if (jobs == null) {
            throw new IllegalArgumentException();
        }

        List<DtoJob> dtos = new ArrayList<>();

        for (Job job : jobs) {
            dtos.add(adapter.toDto(job));
        }

        return dtos;
    }

    @Override
    public List<DtoJob> getJobsByCustomerId(Long id) {

        if (id == null) {
            throw new IllegalArgumentException();
        }

        List<Job> jobs = jobRepository.findByCustomer_CustomerId(id);

        if (jobs == null) {
            throw new IllegalArgumentException();
        }

        List<DtoJob> dtos = new ArrayList<>();

        for (Job job : jobs) {
            dtos.add(adapter.toDto(job));
        }

        return dtos;
    }
}
