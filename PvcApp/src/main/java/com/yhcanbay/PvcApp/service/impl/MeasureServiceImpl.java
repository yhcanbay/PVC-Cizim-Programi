package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.MeasureAdapter;
import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.repository.MeasureRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.IMeasureService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class MeasureServiceImpl implements IMeasureService {
  private final MeasureRepository repository;
  private final CurrentUser current;
  private final Ownership ownership;
  private final DrawingValidator validator;
  private final MeasureAdapter adapter = MeasureAdapter.getInstance();

  public DtoMeasure saveMeasure(DtoMeasure d) {
    if (!(d instanceof DtoPvcMeasure p)) throw ApiException.invalid();
    validator.validate(p);
    var e = adapter.createEntity(d);
    e.setJob(ownership.job(d.getJobId()));
    return adapter.toDto(repository.save(e));
  }

  public List<DtoMeasure> getAllMeasures() {
    return repository.findByJob_Customer_CompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  public List<DtoMeasure> getMeasuresByJobId(Long id) {
    ownership.job(id);
    return repository
        .findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
        .stream()
        .map(adapter::toDto)
        .toList();
  }

  public void deleteMeasure(Long id) {
    repository.delete(ownership.measure(id));
  }

  public DtoMeasure updateMeasure(Long id, DtoMeasure d) {
    var e = ownership.measure(id);
    if (!(d instanceof DtoPvcMeasure p)) throw ApiException.invalid();
    validator.validate(p);
    if (d.getJobId() != null && !d.getJobId().equals(e.getJob().getJobId()))
      throw ApiException.invalid();
    adapter.updateEntity(d, e);
    return adapter.toDto(repository.save(e));
  }
}
