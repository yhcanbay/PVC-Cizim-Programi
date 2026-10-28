package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.CompanyInformationAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;
import com.yhcanbay.PvcApp.repository.CompanyInformationRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.ICompanyInformationService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CompanyInformationServiceImpl implements ICompanyInformationService {
  private final CompanyInformationRepository repository;
  private final CurrentUser current;
  private final CompanyInformationAdapter adapter = CompanyInformationAdapter.getInstance();

  private com.yhcanbay.PvcApp.entity.CompanyInformation owned(Long id) {
    return repository
        .findByCompanyInformationIdAndCompanyUser_CompanyUserId(id, current.id())
        .orElseThrow(ApiException::missing);
  }

  public DtoCompanyInformation saveCompanyInformation(DtoCompanyInformation d) {
    validate(d);
    var e = adapter.createEntity(d);
    e.setCompanyUser(current.entity());
    return adapter.toDto(repository.save(e));
  }

  public void deleteCompanyInformation(Long id) {
    repository.delete(owned(id));
  }

  public DtoCompanyInformation updateCompanyInformation(Long id, DtoCompanyInformation d) {
    var e = owned(id);
    adapter.updateEntity(d, e);
    validate(adapter.toDto(e));
    return adapter.toDto(repository.save(e));
  }

  public List<DtoCompanyInformation> getAllCompanyInformation() {
    return repository.findByCompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  private void validate(DtoCompanyInformation d) {
    InputChecks.text(d.getCompanyName(), 200, true);
    InputChecks.text(d.getCompanyPhoneNumber(), 32, false);
    InputChecks.text(d.getCompanyAddress(), 1000, false);
  }
}
