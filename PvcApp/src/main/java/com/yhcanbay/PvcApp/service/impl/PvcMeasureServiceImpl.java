package com.yhcanbay.PvcApp.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yhcanbay.PvcApp.adapter.PvcMeasureAdapter;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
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
    public DtoCalculatingResult calculatePvcMeasure(Long id) {
        Optional<PvcMeasure> optional = pvcMeasureRepository.findById(id);

        if (optional.isEmpty()) {
            throw new IllegalArgumentException("PvcMeasure not found with id: " + id);
        }

        PvcMeasure pvcMeasure = optional.get();
        ObjectMapper objectMapper = new ObjectMapper();
        String drawingJson = pvcMeasure.getDrawingData();

        try {
            Frame frame = objectMapper.readValue(drawingJson, Frame.class);

            DtoCalculatingResult result = DtoCalculatingResult.builder()
                    .DOGRAMA_PROFILI(0f)
                    .CIFT_ACILIM_AKSESUARI(0f)
                    .KAPI_PROFILI(0f)
                    .KILITLI_KAPI_KILIDI(0f)
                    .BALKON_KILIDI(0f)
                    .WC_KILIDI(0f)
                    .IC_KAPI_KILIDI(0f)
                    .VASISTAS_AKSESUARI(0f)
                    .TEK_CAM(0f)
                    .CIFT_CAM(0f)
                    .TEK_ACILIM_ISPANYOLET(0f)
                    .ISI_CAM(0f)
                    .BUZLU_ISI_CAM(0f)
                    .BUZLU_TEK_CAM(0f)
                    .LAMBIRI(0f)
                    .MONTAJ_MALZEMESI(0f)
                    .SINERJI(0f)
                    .SIVA_TAMIRI(0f)
                    .BUZLU_CIFT_CAM(0f)
                    .MERMER(0f)
                    .NAKLIYE(0f)
                    .build();

            result = frame.hesapla(result);
            return result;

        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to parse drawing data JSON for PvcMeasure id: " + id, e);
        }
    }
}
