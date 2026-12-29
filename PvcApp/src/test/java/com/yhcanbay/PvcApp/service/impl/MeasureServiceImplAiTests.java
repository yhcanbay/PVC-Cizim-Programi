package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import com.yhcanbay.PvcApp.repository.MeasureRepository;
import com.yhcanbay.PvcApp.security.ApiException;
import com.yhcanbay.PvcApp.security.CurrentUser;
import com.yhcanbay.PvcApp.security.DrawingValidator;
import com.yhcanbay.PvcApp.security.Ownership;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MeasureServiceImplAiTests {

  @Mock
  private MeasureRepository repository;

  @Mock
  private CurrentUser current;

  @Mock
  private Ownership ownership;

  @Mock
  private DrawingValidator validator;

  @InjectMocks
  private MeasureServiceImpl measureService;

  private PvcMeasure measure;
  private Job job;

  @BeforeEach
  void setUp() {
    job = new Job();
    job.setJobId(10L);

    measure = new PvcMeasure();
    measure.setMeasureId(100L);
    measure.setJob(job);
    measure.setQuantity(2);
    measure.setEn(500);
    measure.setBoy(600);
    measure.setDrawingData("{\"tip\":\"KASA\"}");
  }

  @Test
  void returnsAllMeasuresForCurrentUser() {
    when(current.id()).thenReturn(1L);
    when(repository.findByJob_Customer_CompanyUser_CompanyUserId(1L)).thenReturn(List.of(measure));

    List<DtoMeasure> result = measureService.getAllMeasures();

    assertNotNull(result);
    assertEquals(1, result.size());
    assertEquals(100L, result.get(0).getMeasureId());
    assertEquals(10L, result.get(0).getJobId());
    verify(repository).findByJob_Customer_CompanyUser_CompanyUserId(1L);
  }

  @Test
  void returnsMeasuresForGivenJobId() {
    when(current.id()).thenReturn(1L);
    when(ownership.job(10L)).thenReturn(job);
    when(repository.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(10L, 1L))
        .thenReturn(List.of(measure));

    List<DtoMeasure> result = measureService.getMeasuresByJobId(10L);

    assertNotNull(result);
    assertEquals(1, result.size());
    assertEquals(100L, result.get(0).getMeasureId());
    verify(ownership).job(10L);
    verify(repository).findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(10L, 1L);
  }

  @Test
  void deletesMeasureWhenFound() {
    when(ownership.measure(100L)).thenReturn(measure);

    measureService.deleteMeasure(100L);

    verify(ownership).measure(100L);
    verify(repository).delete(measure);
  }

  @Test
  void rejectsUpdateWhenDtoIsNotPvcMeasure() {
    DtoMeasure dto = DtoMeasure.builder().measureId(100L).quantity(2).build();
    when(ownership.measure(100L)).thenReturn(measure);

    assertThrows(ApiException.class, () -> measureService.updateMeasure(100L, dto));
  }

  @Test
  void rejectsUpdateWhenJobIdDoesNotMatchEntityJob() {
    DtoPvcMeasure dto =
        DtoPvcMeasure.builder()
            .measureId(100L)
            .jobId(999L)
            .en(600)
            .boy(700)
            .quantity(1)
            .drawingData("{\"tip\":\"KASA\"}")
            .build();
    when(ownership.measure(100L)).thenReturn(measure);

    assertThrows(ApiException.class, () -> measureService.updateMeasure(100L, dto));
    verify(validator).validate(dto);
  }

  @Test
  void updatesMeasureSuccessfully() {
    DtoPvcMeasure dto =
        DtoPvcMeasure.builder()
            .measureId(100L)
            .jobId(10L)
            .en(650)
            .boy(750)
            .quantity(3)
            .drawingData("{\"tip\":\"KASA\",\"genislik\":650}")
            .build();
    when(ownership.measure(100L)).thenReturn(measure);
    when(repository.save(measure)).thenReturn(measure);

    DtoMeasure result = measureService.updateMeasure(100L, dto);

    assertNotNull(result);
    assertTrue(result instanceof DtoPvcMeasure);
    DtoPvcMeasure pvcResult = (DtoPvcMeasure) result;
    assertEquals(650, pvcResult.getEn());
    assertEquals(750, pvcResult.getBoy());
    assertEquals(3, pvcResult.getQuantity());
    verify(validator).validate(dto);
    verify(repository).save(measure);
  }
}