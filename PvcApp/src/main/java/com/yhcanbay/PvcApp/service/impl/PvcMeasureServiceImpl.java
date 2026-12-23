package com.yhcanbay.PvcApp.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yhcanbay.PvcApp.adapter.PvcMeasureAdapter;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.dto.DtoJobQuote;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.dto.DtoQuoteItem;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.entity.PvcMeasure;
import com.yhcanbay.PvcApp.model.drawing.Frame;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.repository.PvcMeasureRepository;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
@org.springframework.transaction.annotation.Transactional
public class PvcMeasureServiceImpl implements IPvcMeasureService {
  @Autowired private com.yhcanbay.PvcApp.security.CurrentUser current;
  @Autowired private com.yhcanbay.PvcApp.security.Ownership ownership;
  @Autowired private com.yhcanbay.PvcApp.security.DrawingValidator validator;

  @Autowired private PvcMeasureRepository pvcMeasureRepository;

  @Autowired private JobRepository jobRepository;

  @Autowired private PriceListRepository priceListRepository;

  private final PvcMeasureAdapter adapter = PvcMeasureAdapter.getInstance();

  @Override
  public DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure) {
    if (dtoPvcMeasure == null) {
      throw new IllegalArgumentException("DtoPvcMeasure cannot be null");
    }
    validator.validate(dtoPvcMeasure);
    PvcMeasure entity = adapter.createEntity(dtoPvcMeasure);
    entity.setJob(ownership.job(dtoPvcMeasure.getJobId()));

    PvcMeasure savedEntity = pvcMeasureRepository.save(entity);
    return adapter.toDto(savedEntity);
  }

  @Override
  public List<DtoPvcMeasure> getAllPvcMeasures() {
    List<PvcMeasure> entities =
        pvcMeasureRepository.findByJob_Customer_CompanyUser_CompanyUserId(current.id());
    List<DtoPvcMeasure> dtos = new ArrayList<>();
    for (PvcMeasure entity : entities) {
      dtos.add(adapter.toDto(entity));
    }
    return dtos;
  }

  @Override
  public List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId) {
    ownership.job(jobId);
    if (jobId == null) {
      throw new IllegalArgumentException();
    }

    List<PvcMeasure> measures =
        pvcMeasureRepository.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(
            jobId, current.id());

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
    pvcMeasureRepository.delete(
        pvcMeasureRepository
            .findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
            .orElseThrow(com.yhcanbay.PvcApp.security.ApiException::missing));
  }

  @Override
  public DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure) {
    Optional<PvcMeasure> optional =
        Optional.of(
            pvcMeasureRepository
                .findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
                .orElseThrow(com.yhcanbay.PvcApp.security.ApiException::missing));
    if (optional.isPresent()) {
      PvcMeasure entity = optional.get();
      validator.validate(dtoPvcMeasure);
      if (dtoPvcMeasure.getJobId() != null
          && !dtoPvcMeasure.getJobId().equals(entity.getJob().getJobId()))
        throw com.yhcanbay.PvcApp.security.ApiException.invalid();
      adapter.updateEntity(dtoPvcMeasure, entity);

      if (dtoPvcMeasure.getJobId() != null) {
        entity.setJob(ownership.job(dtoPvcMeasure.getJobId()));
      }

      PvcMeasure updatedEntity = pvcMeasureRepository.save(entity);
      return adapter.toDto(updatedEntity);
    }
    return null;
  }

  @Override
  public DtoCalculatingResult calculatePvcMeasure(Long id) {
    Optional<PvcMeasure> optional =
        Optional.of(
            pvcMeasureRepository
                .findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
                .orElseThrow(com.yhcanbay.PvcApp.security.ApiException::missing));

    if (optional.isEmpty()) {
      throw new IllegalArgumentException("PvcMeasure not found with id: " + id);
    }

    PvcMeasure pvcMeasure = optional.get();
    ObjectMapper objectMapper = new ObjectMapper();
    String drawingJson = pvcMeasure.getDrawingData();
    validator.validate(adapter.toDto(pvcMeasure));

    try {
      Frame frame = objectMapper.readValue(drawingJson, Frame.class);

      DtoCalculatingResult result =
          DtoCalculatingResult.builder()
              // Color-based profile fields
              .WIN60_BEYAZ(0f)
              .WIN60_KAHVERENGI(0f)
              .WIN60_ANTRASIT(0f)
              .WIN70_BEYAZ(0f)
              .WIN70_KAHVERENGI(0f)
              .WIN70_ANTRASIT(0f)
              .SURME_BEYAZ(0f)
              .SURME_KAHVERENGI(0f)
              .SURME_ANTRASIT(0f)
              // Other fields
              .CIFT_ACILIM_AKSESUARI(0f)
              .KAPI_PROFILI_BEYAZ(0f)
              .KAPI_PROFILI_KAHVERENGI(0f)
              .KAPI_PROFILI_ANTRASIT(0f)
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
              .SINERJI_CAM(0f)
              .SIVA_TAMIRI(0f)
              .BUZLU_CIFT_CAM(0f)
              .MERMER(0f)
              .NAKLIYE(0f)
              // Context fields
              .currentProfileType(null)
              .currentProfileColor(null)
              .build();

      result = frame.hesapla(result);
      return result;

    } catch (JsonProcessingException e) {
      throw com.yhcanbay.PvcApp.security.ApiException.invalid();
    }
  }

  @Override
  public DtoJobQuote calculateJobQuote(Long jobId) {
    Optional<Job> jobOptional = Optional.of(ownership.job(jobId));
    if (jobOptional.isEmpty()) {
      throw new IllegalArgumentException("Job not found with id: " + jobId);
    }

    Job job = jobOptional.get();
    List<PvcMeasure> measures =
        pvcMeasureRepository.findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(
            jobId, current.id());

    Map<String, Float> totalQuantities = new HashMap<>();

    for (PvcMeasure measure : measures) {
      DtoCalculatingResult result = calculatePvcMeasure(measure.getMeasureId());

      // Get the quantity multiplier for this measure
      int quantity = measure.getQuantity();

      // Color-based profiles - multiply by quantity
      totalQuantities.merge("WIN60_BEYAZ", result.getWIN60_BEYAZ() * quantity, Float::sum);
      totalQuantities.merge(
          "WIN60_KAHVERENGI", result.getWIN60_KAHVERENGI() * quantity, Float::sum);
      totalQuantities.merge("WIN60_ANTRASIT", result.getWIN60_ANTRASIT() * quantity, Float::sum);
      totalQuantities.merge("WIN70_BEYAZ", result.getWIN70_BEYAZ() * quantity, Float::sum);
      totalQuantities.merge(
          "WIN70_KAHVERENGI", result.getWIN70_KAHVERENGI() * quantity, Float::sum);
      totalQuantities.merge("WIN70_ANTRASIT", result.getWIN70_ANTRASIT() * quantity, Float::sum);
      totalQuantities.merge("SURME_BEYAZ", result.getSURME_BEYAZ() * quantity, Float::sum);
      totalQuantities.merge(
          "SURME_KAHVERENGI", result.getSURME_KAHVERENGI() * quantity, Float::sum);
      totalQuantities.merge("SURME_ANTRASIT", result.getSURME_ANTRASIT() * quantity, Float::sum);
      totalQuantities.merge(
          "CIFT_ACILIM_AKSESUARI", result.getCIFT_ACILIM_AKSESUARI() * quantity, Float::sum);
      totalQuantities.merge(
          "KAPI_PROFILI_BEYAZ", result.getKAPI_PROFILI_BEYAZ() * quantity, Float::sum);
      totalQuantities.merge(
          "KAPI_PROFILI_KAHVERENGI", result.getKAPI_PROFILI_KAHVERENGI() * quantity, Float::sum);
      totalQuantities.merge(
          "KAPI_PROFILI_ANTRASIT", result.getKAPI_PROFILI_ANTRASIT() * quantity, Float::sum);
      totalQuantities.merge(
          "KILITLI_KAPI_KILIDI", result.getKILITLI_KAPI_KILIDI() * quantity, Float::sum);
      totalQuantities.merge("BALKON_KILIDI", result.getBALKON_KILIDI() * quantity, Float::sum);
      totalQuantities.merge("WC_KILIDI", result.getWC_KILIDI() * quantity, Float::sum);
      totalQuantities.merge("IC_KAPI_KILIDI", result.getIC_KAPI_KILIDI() * quantity, Float::sum);
      totalQuantities.merge(
          "VASISTAS_AKSESUARI", result.getVASISTAS_AKSESUARI() * quantity, Float::sum);
      totalQuantities.merge("TEK_CAM", result.getTEK_CAM() * quantity, Float::sum);
      totalQuantities.merge("CIFT_CAM", result.getCIFT_CAM() * quantity, Float::sum);
      totalQuantities.merge(
          "TEK_ACILIM_ISPANYOLET", result.getTEK_ACILIM_ISPANYOLET() * quantity, Float::sum);
      totalQuantities.merge("ISI_CAM", result.getISI_CAM() * quantity, Float::sum);
      totalQuantities.merge("BUZLU_ISI_CAM", result.getBUZLU_ISI_CAM() * quantity, Float::sum);
      totalQuantities.merge("BUZLU_TEK_CAM", result.getBUZLU_TEK_CAM() * quantity, Float::sum);
      totalQuantities.merge("LAMBIRI", result.getLAMBIRI() * quantity, Float::sum);
      totalQuantities.merge(
          "MONTAJ_MALZEMESI", result.getMONTAJ_MALZEMESI() * quantity, Float::sum);
      totalQuantities.merge("SINERJI", result.getSINERJI_CAM() * quantity, Float::sum);
      totalQuantities.merge("SIVA_TAMIRI", result.getSIVA_TAMIRI() * quantity, Float::sum);
      totalQuantities.merge("BUZLU_CIFT_CAM", result.getBUZLU_CIFT_CAM() * quantity, Float::sum);
      totalQuantities.merge("MERMER", result.getMERMER() * quantity, Float::sum);
      totalQuantities.merge("NAKLIYE", result.getNAKLIYE() * quantity, Float::sum);
    }

    // Calculate total profile length (kasa, kanat, kayit profiles)
    float totalProfileLength = 0f;
    totalProfileLength += totalQuantities.getOrDefault("WIN60_BEYAZ", 0f);
    totalProfileLength += totalQuantities.getOrDefault("WIN60_KAHVERENGI", 0f);
    totalProfileLength += totalQuantities.getOrDefault("WIN60_ANTRASIT", 0f);
    totalProfileLength += totalQuantities.getOrDefault("WIN70_BEYAZ", 0f);
    totalProfileLength += totalQuantities.getOrDefault("WIN70_KAHVERENGI", 0f);
    totalProfileLength += totalQuantities.getOrDefault("WIN70_ANTRASIT", 0f);
    totalProfileLength += totalQuantities.getOrDefault("SURME_BEYAZ", 0f);
    totalProfileLength += totalQuantities.getOrDefault("SURME_KAHVERENGI", 0f);
    totalProfileLength += totalQuantities.getOrDefault("SURME_ANTRASIT", 0f);
    totalProfileLength += totalQuantities.getOrDefault("KAPI_PROFILI_BEYAZ", 0f);
    totalProfileLength += totalQuantities.getOrDefault("KAPI_PROFILI_KAHVERENGI", 0f);
    totalProfileLength += totalQuantities.getOrDefault("KAPI_PROFILI_ANTRASIT", 0f);

    // Montaj malzemesi is 1/10th of total profile length, rounded to whole number
    float montajMalzemesiQuantity = Math.round(totalProfileLength / 10f);
    totalQuantities.put("MONTAJ_MALZEMESI", montajMalzemesiQuantity);

    // Nakliye remains fixed at 1
    totalQuantities.put("NAKLIYE", 1f);

    List<PriceList> priceList = priceListRepository.findByCompanyUser_CompanyUserId(current.id());
    Map<String, PriceList> priceMap =
        priceList.stream().collect(Collectors.toMap(PriceList::getValue, p -> p));

    List<DtoQuoteItem> items = new ArrayList<>();
    // No price calculation on backend anymore, subtotal is 0
    float subtotal = 0f;

    // Defined order for the quote items
    List<String> orderedKeys =
        java.util.Arrays.asList(
            // Color-based Profiles
            "WIN70_BEYAZ",
            "WIN70_KAHVERENGI",
            "WIN70_ANTRASIT",
            "WIN60_BEYAZ",
            "WIN60_KAHVERENGI",
            "WIN60_ANTRASIT",
            "SURME_BEYAZ",
            "SURME_KAHVERENGI",
            "SURME_ANTRASIT",
            "KAPI_PROFILI_BEYAZ",
            "KAPI_PROFILI_KAHVERENGI",
            "KAPI_PROFILI_ANTRASIT",
            // Accessories
            "TEK_ACILIM_ISPANYOLET",
            "CIFT_ACILIM_AKSESUARI",
            "VASISTAS_AKSESUARI",
            "KILITLI_KAPI_KILIDI",
            "WC_KILIDI",
            "BALKON_KILIDI",
            "IC_KAPI_KILIDI",
            // Glasses
            "ISI_CAM",
            "SINERJI",
            "CIFT_CAM",
            "TEK_CAM",
            "BUZLU_ISI_CAM",
            "BUZLU_CIFT_CAM",
            "BUZLU_TEK_CAM",
            "SINERJI_CAM",
            "LAMBIRI",
            // Services/Other
            "MONTAJ_MALZEMESI",
            "NAKLIYE",
            "SIVA_TAMIRI",
            "MERMER");

    for (String productKey : orderedKeys) {
      Float quantity = totalQuantities.get(productKey);
      if (quantity != null && quantity > 0) {
        PriceList price = priceMap.get(productKey);
        String unit = (price != null) ? price.getUnit() : "adet"; // Default unit if not found

        // Backend only sends quantity and unit. Prices are handled by frontend.
        items.add(
            DtoQuoteItem.builder()
                .productName(productKey)
                .quantity(quantity)
                .unit(unit)
                .unitPrice(0f)
                .totalPrice(0f)
                .build());
      }
    }

    float kdvRate = 20f;
    float kdvAmount = 0f;
    float total = 0f;

    String customerName =
        job.getCustomer() != null
            ? job.getCustomer().getFirstName() + " " + job.getCustomer().getLastName()
            : "Müşteri Bilgisi Yok";

    return DtoJobQuote.builder()
        .jobId(jobId)
        .jobName(job.getJobName())
        .customerName(customerName)
        .items(items)
        .subtotal(subtotal)
        .kdvRate(kdvRate)
        .kdvAmount(kdvAmount)
        .total(total)
        .quoteDate(LocalDate.now().toString())
        .build();
  }
}
