package com.yhcanbay.PvcApp.adapter;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.PvcMeasure;

public class PvcMeasureAdapter implements IBasicAdapter<PvcMeasure, DtoPvcMeasure> {

    private static volatile PvcMeasureAdapter instance;

    public static PvcMeasureAdapter getInstance() {
        if (instance == null) {
            synchronized (PvcMeasureAdapter.class) {
                if (instance == null) {
                    instance = new PvcMeasureAdapter();
                }
            }
        }
        return instance;
    }

    private PvcMeasureAdapter() {
    }

    @Override
    public DtoPvcMeasure toDto(PvcMeasure entity) {
        if (entity == null) {
            return null;
        }

        Long jobId = (entity.getJob() != null) ? entity.getJob().getJobId() : null;

        return DtoPvcMeasure.builder()
                .measureId(entity.getMeasureId())
                .jobId(jobId)
                .quantity(entity.getQuantity())
                .en(entity.getEn())
                .boy(entity.getBoy())
                .drawingData(entity.getDrawingData())
                .build();
    }

    @Override
    public PvcMeasure createEntity(DtoPvcMeasure dto) {
        if (dto == null) {
            return null;
        }
        PvcMeasure entity = new PvcMeasure();
        entity.setEn(dto.getEn());
        entity.setBoy(dto.getBoy());
        entity.setDrawingData(dto.getDrawingData());
        entity.setQuantity(dto.getQuantity());
        return entity;
    }

    @Override
    public void updateEntity(DtoPvcMeasure dto, PvcMeasure entity) {
        if (dto == null || entity == null) {
            return;
        }
        entity.setEn(dto.getEn());
        entity.setBoy(dto.getBoy());
        entity.setDrawingData(dto.getDrawingData());
        entity.setQuantity(dto.getQuantity());
    }
}
