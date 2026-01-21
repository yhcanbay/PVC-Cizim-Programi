package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.MeasureAdapter;
import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.entity.Measure;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.MeasureRepository;
import com.yhcanbay.PvcApp.service.IMeasureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class MeasureServiceImpl implements IMeasureService {

    @Autowired
    private MeasureRepository measureRepository;

    @Autowired
    private JobRepository jobRepository;

    private final MeasureAdapter adapter = MeasureAdapter.getInstance();

    @Override
    public DtoMeasure saveMeasure(DtoMeasure dtoMeasure) {
        if (dtoMeasure == null) {
            throw new IllegalArgumentException("DtoMeasure cannot be null");
        }
        Measure entity = adapter.createEntity(dtoMeasure);

        if (dtoMeasure.getJobId() != null) {
            jobRepository.findById(dtoMeasure.getJobId())
                    .ifPresent(entity::setJob);
        }

        Measure savedEntity = measureRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public List<DtoMeasure> getAllMeasures() {
        List<Measure> entities = measureRepository.findAll();
        List<DtoMeasure> dtos = new ArrayList<>();
        for (Measure entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }

    @Override
    public List<DtoMeasure> getMeasuresByJobId(Long jobId) {
        if (jobId == null) {
            throw new IllegalArgumentException();
        }

        List<Measure> measures = measureRepository.findByJob_JobId(jobId);

        if (measures == null) {
            throw new IllegalArgumentException();
        }

        List<DtoMeasure> dtos = new ArrayList<>();

        for (Measure measure : measures) {
            dtos.add(adapter.toDto(measure));
        }

        return dtos;
    }

    @Override
    public void deleteMeasure(Long id) {
        measureRepository.deleteById(id);
    }

    @Override
    public DtoMeasure updateMeasure(Long id, DtoMeasure dtoMeasure) {
        Optional<Measure> optional = measureRepository.findById(id);
        if (optional.isPresent()) {
            Measure entity = optional.get();
            adapter.updateEntity(dtoMeasure, entity);

            // Update Job if changed? Usually update doesn't change parent widely, but if
            // needed:
            if (dtoMeasure.getJobId() != null) {
                jobRepository.findById(dtoMeasure.getJobId()).ifPresent(entity::setJob);
            }

            Measure updatedEntity = measureRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }
}
