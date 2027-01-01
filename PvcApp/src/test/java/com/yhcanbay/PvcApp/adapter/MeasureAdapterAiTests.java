package com.yhcanbay.PvcApp.adapter;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.Measure;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class MeasureAdapterAiTests {

  private MeasureAdapter adapter;

  @BeforeEach
  void setUp() {
    adapter = MeasureAdapter.getInstance();
  }

  @Test
  void toDtoReturnsNullWhenEntityIsNull() {
    assertNull(adapter.toDto(null));
  }

  @Test
  void toDtoMapsBaseMeasureToDtoMeasure() {
    Job job = mock(Job.class);
    when(job.getJobId()).thenReturn(101L);

    Measure measure = Measure.builder()
        .measureId(1L)
        .job(job)
        .quantity(5)
        .build();

    DtoMeasure dto = adapter.toDto(measure);

    assertNotNull(dto);
    assertFalse(dto instanceof DtoPvcMeasure);
    assertEquals(1L, dto.getMeasureId());
    assertEquals(101L, dto.getJobId());
    assertEquals(5, dto.getQuantity());
  }

  @Test
  void toDtoMapsBaseMeasureWithNullJob() {
    Measure measure = Measure.builder()
        .measureId(2L)
        .job(null)
        .quantity(3)
        .build();

    DtoMeasure dto = adapter.toDto(measure);

    assertNotNull(dto);
    assertEquals(2L, dto.getMeasureId());
    assertNull(dto.getJobId());
    assertEquals(3, dto.getQuantity());
  }

  @Test
  void createEntityReturnsNullWhenDtoIsNull() {
    assertNull(adapter.createEntity(null));
  }

  @Test
  void createEntityReturnsNullWhenDtoIsNotDtoPvcMeasure() {
    DtoMeasure dto = DtoMeasure.builder()
        .measureId(1L)
        .quantity(3)
        .build();

    assertNull(adapter.createEntity(dto));
  }

  @Test
  void updateEntityDoesNothingWhenDtoOrEntityIsNull() {
    PvcMeasure entity = new PvcMeasure();
    entity.setEn(100);

    adapter.updateEntity(null, entity);
    assertEquals(100, entity.getEn());

    DtoPvcMeasure dto = DtoPvcMeasure.builder().en(200).build();
    adapter.updateEntity(dto, null);

    adapter.updateEntity(null, null);
  }

  @Test
  void updateEntityUpdatesPvcMeasureProperties() {
    DtoPvcMeasure dto = DtoPvcMeasure.builder()
        .en(1200)
        .boy(1500)
        .drawingData("{\"id\":\"drawing1\"}")
        .quantity(4)
        .build();

    PvcMeasure entity = new PvcMeasure();
    entity.setEn(800);
    entity.setBoy(900);
    entity.setDrawingData("oldData");
    entity.setQuantity(1);

    adapter.updateEntity(dto, entity);

    assertEquals(1200, entity.getEn());
    assertEquals(1500, entity.getBoy());
    assertEquals("{\"id\":\"drawing1\"}", entity.getDrawingData());
    assertEquals(4, entity.getQuantity());
  }

  @Test
  void updateEntityPreservesDrawingDataWhenDtoDrawingDataIsNull() {
    DtoPvcMeasure dto = DtoPvcMeasure.builder()
        .en(500)
        .boy(600)
        .drawingData(null)
        .quantity(2)
        .build();

    PvcMeasure entity = new PvcMeasure();
    entity.setDrawingData("keepThis");

    adapter.updateEntity(dto, entity);

    assertEquals(500, entity.getEn());
    assertEquals(600, entity.getBoy());
    assertEquals("keepThis", entity.getDrawingData());
    assertEquals(2, entity.getQuantity());
  }

  @Test
  void updateEntityDoesNotUpdateWhenTypesDoNotMatch() {
    DtoMeasure baseDto = DtoMeasure.builder().quantity(10).build();
    PvcMeasure pvcEntity = new PvcMeasure();
    pvcEntity.setQuantity(1);

    adapter.updateEntity(baseDto, pvcEntity);
    assertEquals(1, pvcEntity.getQuantity());

    DtoPvcMeasure pvcDto = DtoPvcMeasure.builder().quantity(10).build();
    Measure baseEntity = Measure.builder().quantity(1).build();

    adapter.updateEntity(pvcDto, baseEntity);
    assertEquals(1, baseEntity.getQuantity());
  }
}
