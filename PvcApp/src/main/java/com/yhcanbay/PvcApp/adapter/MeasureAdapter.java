package com.yhcanbay.PvcApp.adapter;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.Measure;
import com.yhcanbay.PvcApp.entity.PvcMeasure;

import java.util.Optional;

public class MeasureAdapter implements IBasicAdapter<Measure, DtoMeasure> {

    private static volatile MeasureAdapter instance;

    public static MeasureAdapter getInstance() {
        if (instance == null) {
            synchronized (MeasureAdapter.class) {
                if (instance == null) {
                    instance = new MeasureAdapter();
                }
            }
        }
        return instance;
    }

    private MeasureAdapter() {
    }

    @Override
    public DtoMeasure toDto(Measure entity) {
        if (entity == null) {
            return null;
        }

        // jobId logic
        Long jobId = (entity.getJob() != null) ? entity.getJob().getJobId() : null;

        if (entity instanceof PvcMeasure) {
            PvcMeasure pvcEntity = (PvcMeasure) entity;
            return DtoPvcMeasure.builder()
                    .measureId(pvcEntity.getMeasureId())
                    .jobId(jobId)
                    .quantity(pvcEntity.getQuantity())
                    .en(pvcEntity.getEn())
                    .boy(pvcEntity.getBoy())
                    .drawingData(pvcEntity.getDrawingData())
                    .build();
        }

        return DtoMeasure.builder()
                .measureId(entity.getMeasureId())
                .jobId(jobId)
                .quantity(entity.getQuantity())
                .build();
    }

    @Override
    public Measure createEntity(DtoMeasure dto) {
        if (dto == null) {
            return null;
        }

        if (dto instanceof DtoPvcMeasure) {
            DtoPvcMeasure pvcDto = (DtoPvcMeasure) dto;
            PvcMeasure entity = new PvcMeasure();
            entity.setEn(pvcDto.getEn());
            entity.setBoy(pvcDto.getBoy());
            entity.setDrawingData(pvcDto.getDrawingData());
            entity.setQuantity(pvcDto.getQuantity());
            return entity;
        }

        return null;
    }

    @Override
    public void updateEntity(DtoMeasure dto, Measure entity) {
        if (dto == null || entity == null) {
            return;
        }

        if (dto instanceof DtoPvcMeasure && entity instanceof PvcMeasure) {
            DtoPvcMeasure pvcDto = (DtoPvcMeasure) dto;
            PvcMeasure pvcEntity = (PvcMeasure) entity;

            pvcEntity.setEn(pvcDto.getEn());
            pvcEntity.setBoy(pvcDto.getBoy());
            Optional.ofNullable(pvcDto.getDrawingData()).ifPresent(pvcEntity::setDrawingData);
            pvcEntity.setQuantity(pvcDto.getQuantity());
        }
    }
}
