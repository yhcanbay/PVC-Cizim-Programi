package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.repository.PvcMeasureRepository;
import com.yhcanbay.PvcApp.security.ApiException;
import com.yhcanbay.PvcApp.security.CurrentUser;
import com.yhcanbay.PvcApp.security.DrawingValidator;
import com.yhcanbay.PvcApp.security.Ownership;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PvcMeasureServiceImplAiTests {

  @Mock private PvcMeasureRepository measures;
  @Mock private PriceListRepository prices;
  @Mock private CurrentUser current;
  @Mock private Ownership ownership;
  @Mock private DrawingValidator validator;

  @InjectMocks private PvcMeasureServiceImpl service;

  @Test
  void savePvcMeasureShouldValidateAndSaveEntity() {
    DtoPvcMeasure dto =
        DtoPvcMeasure.builder()
            .jobId(10L)
            .en(1000)
            .boy(2000)
            .quantity(2)
            .drawingData("{}")
            .build();

    Job job = mock(Job.class);
    when(job.getJobId()).thenReturn(10L);
    when(ownership.job(10L)).thenReturn(job);
    when(measures.save(any(PvcMeasure.class)))
        .thenAnswer(
            invocation -> {
              PvcMeasure m = invocation.getArgument(0);
              m.setMeasureId(99L);
              return m;
            });

    DtoPvcMeasure result = service.savePvcMeasure(dto);

    verify(validator).validate(dto);
    assertNotNull(result);
    assertEquals(99L, result.getMeasureId());
    assertEquals(10L, result.getJobId());
    assertEquals(1000, result.getEn());
    assertEquals(2000, result.getBoy());
    assertEquals(2, result.getQuantity());
  }

  @Test
  void getAllPvcMeasuresShouldReturnDtoList() {
    when(current.id()).thenReturn(5L);
    PvcMeasure measure = new PvcMeasure();
    measure.setMeasureId(101L);
    measure.setEn(800);
    measure.setBoy(1200);
    measure.setQuantity(1);

    when(measures.findByJob_Customer_CompanyUser_CompanyUserId(5L)).thenReturn(List.of(measure));

    List<DtoPvcMeasure> result = service.getAllPvcMeasures();

    assertEquals(1, result.size());
    assertEquals(101L, result.get(0).getMeasureId());
    assertEquals(800, result.get(0).getEn());
    assertEquals(1200, result.get(0).getBoy());
  }

  @Test
  void getPvcMeasuresByJobIdShouldCheckOwnershipAndReturnDtoList() {
    Long jobId = 12L;
    when(current.id()).thenReturn(5L);
    Job job = mock(Job.class);
    when(ownership.job(jobId)).thenReturn(job);

    PvcMeasure measure = new PvcMeasure();
    measure.setMeasureId(102L);
    when(measures.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(jobId, 5L))
        .thenReturn(List.of(measure));

    List<DtoPvcMeasure> result = service.getPvcMeasuresByJobId(jobId);

    verify(ownership).job(jobId);
    assertEquals(1, result.size());
    assertEquals(102L, result.get(0).getMeasureId());
  }

  @Test
  void deletePvcMeasureShouldDeleteOwnedMeasure() {
    Long measureId = 15L;
    when(current.id()).thenReturn(5L);
    PvcMeasure measure = new PvcMeasure();
    measure.setMeasureId(measureId);
    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(measureId, 5L))
        .thenReturn(Optional.of(measure));

    service.deletePvcMeasure(measureId);

    verify(measures).delete(measure);
  }

  @Test
  void updatePvcMeasureShouldThrowWhenJobIdDoesNotMatch() {
    Long measureId = 15L;
    when(current.id()).thenReturn(5L);
    PvcMeasure entity = new PvcMeasure();
    Job existingJob = mock(Job.class);
    when(existingJob.getJobId()).thenReturn(10L);
    entity.setJob(existingJob);

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(measureId, 5L))
        .thenReturn(Optional.of(entity));

    DtoPvcMeasure dto =
        DtoPvcMeasure.builder().jobId(20L).en(1000).boy(2000).quantity(1).build();

    ApiException ex = assertThrows(ApiException.class, () -> service.updatePvcMeasure(measureId, dto));
    assertEquals("INVALID_REQUEST", ex.code);
    verify(validator).validate(dto);
  }

  @Test
  void updatePvcMeasureShouldUpdateAndSaveEntity() {
    Long measureId = 15L;
    when(current.id()).thenReturn(5L);
    PvcMeasure entity = new PvcMeasure();
    Job existingJob = mock(Job.class);
    when(existingJob.getJobId()).thenReturn(10L);
    entity.setJob(existingJob);
    entity.setMeasureId(measureId);

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(measureId, 5L))
        .thenReturn(Optional.of(entity));
    when(measures.save(entity)).thenReturn(entity);

    DtoPvcMeasure dto =
        DtoPvcMeasure.builder()
            .jobId(10L)
            .en(1500)
            .boy(2200)
            .quantity(3)
            .drawingData("new-drawing")
            .build();

    DtoPvcMeasure result = service.updatePvcMeasure(measureId, dto);

    verify(validator).validate(dto);
    verify(measures).save(entity);
    assertEquals(1500, result.getEn());
    assertEquals(2200, result.getBoy());
    assertEquals(3, result.getQuantity());
    assertEquals("new-drawing", result.getDrawingData());
    assertEquals(10L, result.getJobId());
  }

  @Test
  void calculatePvcMeasureShouldThrowApiExceptionWhenDrawingDataIsInvalidJson() {
    Long measureId = 15L;
    when(current.id()).thenReturn(5L);
    PvcMeasure entity = new PvcMeasure();
    entity.setMeasureId(measureId);
    entity.setDrawingData("invalid json string");

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(measureId, 5L))
        .thenReturn(Optional.of(entity));

    ApiException ex = assertThrows(ApiException.class, () -> service.calculatePvcMeasure(measureId));
    assertEquals("INVALID_REQUEST", ex.code);
  }
}
