package com.yhcanbay.PvcApp.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yhcanbay.PvcApp.adapter.PvcMeasureAdapter;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import com.yhcanbay.PvcApp.model.drawing.Frame;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.PvcMeasureRepository;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class PvcMeasureServiceImpl implements IPvcMeasureService {

    @Autowired
    private PvcMeasureRepository pvcMeasureRepository;

    @Autowired
    private JobRepository jobRepository;

    private final PvcMeasureAdapter adapter = PvcMeasureAdapter.getInstance();

    @Override
    public DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure) {
        if (dtoPvcMeasure == null) {
            throw new IllegalArgumentException("DtoPvcMeasure cannot be null");
        }
        PvcMeasure entity = adapter.createEntity(dtoPvcMeasure);

        if (dtoPvcMeasure.getJobId() != null) {
            jobRepository.findById(dtoPvcMeasure.getJobId())
                    .ifPresent(entity::setJob);
        }

        PvcMeasure savedEntity = pvcMeasureRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public List<DtoPvcMeasure> getAllPvcMeasures() {
        List<PvcMeasure> entities = pvcMeasureRepository.findAll();
        List<DtoPvcMeasure> dtos = new ArrayList<>();
        for (PvcMeasure entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }

    @Override
    public List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId) {
        if (jobId == null) {
            throw new IllegalArgumentException();
        }

        List<PvcMeasure> measures = pvcMeasureRepository.findByJob_JobId(jobId);

        if (measures == null) {
            throw new IllegalArgumentException();
        }

        List<DtoPvcMeasure> dtos = new ArrayList<>();

        for (PvcMeasure measure : measures) {
            dtos.add(adapter.toDto(measure));
        }

        return dtos;
    }

    @Override
    public void deletePvcMeasure(Long id) {
        pvcMeasureRepository.deleteById(id);
    }

    @Override
    public DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure) {
        Optional<PvcMeasure> optional = pvcMeasureRepository.findById(id);
        if (optional.isPresent()) {
            PvcMeasure entity = optional.get();
            adapter.updateEntity(dtoPvcMeasure, entity);

            if (dtoPvcMeasure.getJobId() != null) {
                jobRepository.findById(dtoPvcMeasure.getJobId()).ifPresent(entity::setJob);
            }

            PvcMeasure updatedEntity = pvcMeasureRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }

    @Override
    public Frame calculatePvcMeasure(Long id) {
        Optional<PvcMeasure> optional =  pvcMeasureRepository.findById(id);

        if(optional.isEmpty()){
            throw new IllegalArgumentException();
        }

        PvcMeasure pvcMeasure = optional.get();

        ObjectMapper objectMapper = new ObjectMapper();

        String text = pvcMeasure.getDrawingData();

        try {
            Frame frame = objectMapper.readValue(text, Frame.class);
            
            System.out.println(frame.getProfileSeries());

            System.out.println(frame.getContents());
            
            return frame;
        } catch (JsonProcessingException e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        }
        return null;
    }
}
