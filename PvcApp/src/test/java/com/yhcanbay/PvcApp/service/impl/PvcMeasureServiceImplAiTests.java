package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.model.*;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.repository.PvcMeasureRepository;
import com.yhcanbay.PvcApp.security.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PvcMeasureServiceImplAiTests {

  @Mock
  private PvcMeasureRepository measures;

  @Mock
  private PriceListRepository prices;

  @Mock
  private CurrentUser current;

  @Mock
  private Ownership ownership;

  @Mock
  private DrawingValidator validator;

  @InjectMocks
  private PvcMeasureServiceImpl pvcMeasureService;

  @Test
  void savePvcMeasure_shouldValidateAndSave() {
    var dto = DtoPvcMeasure.builder()
        .jobId(1L)
        .quantity(1)
        .en(1000)
        .boy(2000)
        .drawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}")
        .build();

    var job = new Job();
    job.setJobId(1L);
    when(ownership.job(1L)).thenReturn(job);

    var savedEntity = new PvcMeasure();
    savedEntity.setMeasureId(10L);
    savedEntity.setEn(1000);
    savedEntity.setBoy(2000);
    savedEntity.setQuantity(1);
    savedEntity.setDrawingData(dto.getDrawingData());
    savedEntity.setJob(job);

    when(measures.save(any(PvcMeasure.class))).thenReturn(savedEntity);

    var result = pvcMeasureService.savePvcMeasure(dto);

    assertNotNull(result);
    assertEquals(10L, result.getMeasureId());
    verify(validator).validate(dto);
    verify(ownership).job(1L);
    verify(measures).save(any(PvcMeasure.class));
  }

  @Test
  void getAllPvcMeasures_shouldReturnList() {
    when(current.id()).thenReturn(100L);
    var entity = new PvcMeasure();
    entity.setMeasureId(5L);
    entity.setEn(1000);
    entity.setBoy(2000);
    entity.setQuantity(1);
    entity.setDrawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}");

    when(measures.findByJob_Customer_CompanyUser_CompanyUserId(100L)).thenReturn(List.of(entity));

    var result = pvcMeasureService.getAllPvcMeasures();

    assertEquals(1, result.size());
    assertEquals(5L, result.get(0).getMeasureId());
    verify(measures).findByJob_Customer_CompanyUser_CompanyUserId(100L);
  }

  @Test
  void getPvcMeasuresByJobId_shouldReturnList() {
    when(current.id()).thenReturn(100L);
    var job = new Job();
    job.setJobId(2L);
    when(ownership.job(2L)).thenReturn(job);

    var entity = new PvcMeasure();
    entity.setMeasureId(8L);
    entity.setEn(1000);
    entity.setBoy(2000);
    entity.setQuantity(1);
    entity.setDrawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}");

    when(measures.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(2L, 100L)).thenReturn(List.of(entity));

    var result = pvcMeasureService.getPvcMeasuresByJobId(2L);

    assertEquals(1, result.size());
    assertEquals(8L, result.get(0).getMeasureId());
    verify(ownership).job(2L);
  }

  @Test
  void deletePvcMeasure_shouldDeleteOwned() {
    when(current.id()).thenReturn(100L);
    var entity = new PvcMeasure();
    entity.setMeasureId(3L);

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(3L, 100L))
        .thenReturn(Optional.of(entity));

    pvcMeasureService.deletePvcMeasure(3L);

    verify(measures).delete(entity);
  }

  @Test
  void updatePvcMeasure_shouldUpdateAndSave() {
    when(current.id()).thenReturn(100L);
    var existingJob = new Job();
    existingJob.setJobId(1L);

    var entity = new PvcMeasure();
    entity.setMeasureId(4L);
    entity.setJob(existingJob);
    entity.setEn(1000);
    entity.setBoy(2000);
    entity.setQuantity(1);

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(4L, 100L))
        .thenReturn(Optional.of(entity));

    var dto = DtoPvcMeasure.builder()
        .jobId(1L)
        .quantity(2)
        .en(1000)
        .boy(2000)
        .drawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}")
        .build();

    when(measures.save(entity)).thenReturn(entity);

    var result = pvcMeasureService.updatePvcMeasure(4L, dto);

    assertNotNull(result);
    assertEquals(2, result.getQuantity());
    verify(validator).validate(dto);
    verify(measures).save(entity);
  }

  @Test
  void updatePvcMeasure_shouldThrowWhenJobIdChanges() {
    when(current.id()).thenReturn(100L);
    var existingJob = new Job();
    existingJob.setJobId(1L);

    var entity = new PvcMeasure();
    entity.setMeasureId(4L);
    entity.setJob(existingJob);

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(4L, 100L))
        .thenReturn(Optional.of(entity));

    var dto = DtoPvcMeasure.builder()
        .jobId(2L)
        .quantity(1)
        .en(1000)
        .boy(2000)
        .drawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}")
        .build();

    assertThrows(ApiException.class, () -> pvcMeasureService.updatePvcMeasure(4L, dto));
  }

  @Test
  void calculatePvcMeasure_shouldReturnMap() {
    when(current.id()).thenReturn(100L);
    var entity = new PvcMeasure();
    entity.setMeasureId(7L);
    entity.setEn(1000);
    entity.setBoy(2000);
    entity.setQuantity(1);
    entity.setDrawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}");

    when(measures.findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(7L, 100L))
        .thenReturn(Optional.of(entity));

    var result = pvcMeasureService.calculatePvcMeasure(7L);

    assertNotNull(result);
    assertTrue(result.containsKey(Product.WIN70_BEYAZ));
    assertTrue(result.containsKey(Product.ISI_CAM));
    verify(validator).validate(any(DtoPvcMeasure.class));
  }

  @Test
  void calculateJobQuote_shouldReturnQuote() {
    when(current.id()).thenReturn(100L);
    var customer = new Customer();
    customer.setFirstName("Ali");
    customer.setLastName("Veli");

    var job = new Job();
    job.setJobId(1L);
    job.setJobName(
        "Test Job");
    job.setCustomer(customer);

    when(ownership.job(1L)).thenReturn(job);

    var entity = new PvcMeasure();
    entity.setMeasureId(1L);
    entity.setEn(1000);
    entity.setBoy(2000);
    entity.setQuantity(1);
    entity.setDrawingData("{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":2000,\"profilSerisi\":\"WINAS_70\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":2000,\"dolguTipi\":\"ISICAM\"}}");

    when(measures.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(1L, 100L))
        .thenReturn(List.of(entity));

    when(prices.findByCompanyUser_CompanyUserId(100L)).thenReturn(List.of());

    var quote = pvcMeasureService.calculateJobQuote(1L, 20, BigDecimal.TEN, BigDecimal.TEN);

    assertNotNull(quote);
    assertEquals(1L, quote.jobId());
    assertEquals("Test Job", quote.jobName());
    assertEquals("Ali Veli", quote.customerName());
    assertEquals(20, quote.pricing().kdvRate());
    verify(ownership).job(1L);
  }

  @Test
  void priceQuote_shouldCalculatePricing() {
    var item = new WriteRequests.QuoteItem(Product.WIN70_BEYAZ, BigDecimal.valueOf(10), "mtul", BigDecimal.valueOf(100));
    var change = new WriteRequests.QuoteChange(List.of(item), 20, null);

    var pricing = pvcMeasureService.priceQuote(change);

    assertNotNull(pricing);
    assertEquals(20, pricing.kdvRate());
    assertEquals(0, BigDecimal.valueOf(1000).compareTo(pricing.subtotal()));
    assertEquals(0, BigDecimal.valueOf(1200).compareTo(pricing.total()));
  }
}
