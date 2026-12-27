package com.yhcanbay.PvcApp.adapter;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.Measure;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import org.junit.jupiter.api.Test;

class MeasureAdapterAiTests {

    @Test
    void getInstanceReturnsSameInstance() {
        MeasureAdapter instance1 = MeasureAdapter.getInstance();
        MeasureAdapter instance2 = MeasureAdapter.getInstance();
        assertNotNull(instance1);
        assertSame(instance1, instance2);
    }

    @Test
    void toDtoReturnsNullWhenEntityIsNull() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        DtoMeasure result = adapter.toDto(null);
        assertNull(result);
    }

    @Test
    void toDtoConvertsMeasureToDtoMeasure() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        Job job = new Job();
        job.setJobId(5L);

        Measure measure = new Measure();
        measure.setMeasureId(10L);
        measure.setJob(job);
        measure.setQuantity(2);

        DtoMeasure dto = adapter.toDto(measure);
        assertNotNull(dto);
        assertEquals(10L, dto.getMeasureId());
        assertEquals(5L, dto.getJobId());
        assertEquals(2, dto.getQuantity());
    }

    @Test
    void toDtoConvertsPvcMeasureToDtoPvcMeasure() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        Job job = new Job();
        job.setJobId(8L);

        PvcMeasure pvcMeasure = new PvcMeasure();
        pvcMeasure.setMeasureId(15L);
        pvcMeasure.setJob(job);
        pvcMeasure.setQuantity(4);
        pvcMeasure.setEn(1000);
        pvcMeasure.setBoy(2000);
        pvcMeasure.setDrawingData("testData");

        DtoMeasure dto = adapter.toDto(pvcMeasure);
        assertTrue(dto instanceof DtoPvcMeasure);
        DtoPvcMeasure pvcDto = (DtoPvcMeasure) dto;
        assertEquals(15L, pvcDto.getMeasureId());
        assertEquals(8L, pvcDto.getJobId());
        assertEquals(4, pvcDto.getQuantity());
        assertEquals(1000, pvcDto.getEn());
        assertEquals(2000, pvcDto.getBoy());
        assertEquals("testData", pvcDto.getDrawingData());
    }

    @Test
    void createEntityReturnsNullWhenDtoIsNull() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        Measure result = adapter.createEntity(null);
        assertNull(result);
    }

    @Test
    void createEntityReturnsNullWhenDtoMeasureIsPassed() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        DtoMeasure dtoMeasure = new DtoMeasure(1L, 2L, 3);
        Measure result = adapter.createEntity(dtoMeasure);
        assertNull(result);
    }

    @Test
    void createEntityConvertsDtoPvcMeasureToPvcMeasure() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        DtoPvcMeasure dtoPvcMeasure = DtoPvcMeasure.builder()
                .measureId(1L)
                .jobId(2L)
                .quantity(3)
                .en(1200)
                .boy(2200)
                .drawingData("pvcData")
                .build();

        Measure entity = adapter.createEntity(dtoPvcMeasure);
        assertNotNull(entity);
        assertTrue(entity instanceof PvcMeasure);
        PvcMeasure pvcEntity = (PvcMeasure) entity;
        assertEquals(1200, pvcEntity.getEn());
        assertEquals(2200, pvcEntity.getBoy());
        assertEquals("pvcData", pvcEntity.getDrawingData());
        assertEquals(3, pvcEntity.getQuantity());
    }

    @Test
    void updateEntityDoesNothingWhenDtoOrEntityIsNull() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        PvcMeasure entity = new PvcMeasure();
        entity.setEn(500);

        adapter.updateEntity(null, entity);
        assertEquals(500, entity.getEn());

        DtoPvcMeasure dto = new DtoPvcMeasure();
        dto.setEn(600);
        adapter.updateEntity(dto, null);
        assertEquals(500, entity.getEn());
    }

    @Test
    void updateEntityUpdatesPvcMeasureCorrectly() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        DtoPvcMeasure dto = DtoPvcMeasure.builder()
                .en(1500)
                .boy(2500)
                .quantity(5)
                .drawingData("newDrawing")
                .build();

        PvcMeasure entity = new PvcMeasure();
        entity.setEn(1000);
        entity.setBoy(2000);
        entity.setQuantity(1);
        entity.setDrawingData("oldDrawing");

        adapter.updateEntity(dto, entity);
        assertEquals(1500, entity.getEn());
        assertEquals(2500, entity.getBoy());
        assertEquals(5, entity.getQuantity());
        assertEquals("newDrawing", entity.getDrawingData());
    }

    @Test
    void updateEntityKeepsOldDrawingDataWhenDtoDrawingIsNull() {
        MeasureAdapter adapter = MeasureAdapter.getInstance();
        DtoPvcMeasure dto = DtoPvcMeasure.builder()
                .en(1500)
                .boy(2500)
                .quantity(5)
                .drawingData(null)
                .build();

        PvcMeasure entity = new PvcMeasure();
        entity.setEn(1000);
        entity.setBoy(2000);
        entity.setQuantity(1);
        entity.setDrawingData("oldDrawing");

        adapter.updateEntity(dto, entity);
        assertEquals(1500, entity.getEn());
        assertEquals(2500, entity.getBoy());
        assertEquals(5, entity.getQuantity());
        assertEquals("oldDrawing", entity.getDrawingData());
    }
}
