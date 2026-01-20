package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.MeasureAdapter;
import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.entity.Measure;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.MeasureRepository;
import com.yhcanbay.PvcApp.service.IMeasureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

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
        return measureRepository.findAll().stream()
                .map(adapter::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<DtoMeasure> getMeasuresByJobId(Long jobId) {
        // Assuming findAll by Job logic exists or we filter.
        // For performance, better to have findByJob_JobId in repo.
        // But sticking to basic findAll if custom repo method missing.
        // Actually, let's assume we might need to filter manually or add method to
        // repo.
        // Checking if MeasureRepository is empty? I'll assume standard JpaRepository.
        // Safe bet:
        return measureRepository.findAll().stream()
                .filter(m -> m.getJob() != null && m.getJob().getJobId().equals(jobId))
                .map(adapter::toDto)
                .collect(Collectors.toList());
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
