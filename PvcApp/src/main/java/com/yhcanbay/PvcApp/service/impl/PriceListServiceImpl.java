package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.PriceListAdapter;
import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.IPriceListService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PriceListServiceImpl implements IPriceListService {
  private final PriceListRepository repository;
  private final CurrentUser current;
  private final PriceListAdapter adapter = PriceListAdapter.getInstance();

  private com.yhcanbay.PvcApp.entity.PriceList owned(String value) {
    return repository
        .findByValueAndCompanyUser_CompanyUserId(value, current.id())
        .orElseThrow(ApiException::missing);
  }

  public DtoPriceList savePriceList(DtoPriceList d) {
    validate(d);
    InputChecks.text(d.getValue(), 100, true);
    var e = adapter.createEntity(d);
    e.setCompanyUser(current.entity());
    return adapter.toDto(repository.save(e));
  }

  public void deletePriceList(String value) {
    repository.delete(owned(value));
  }

  public DtoPriceList updatePriceList(String value, DtoPriceList d) {
    var e = owned(value);
    validate(d);
    if (d.getValue() != null && !d.getValue().equals(value)) throw ApiException.invalid();
    e.setPrice(d.getPrice());
    if (d.getUnit() != null) e.setUnit(d.getUnit());
    return adapter.toDto(repository.save(e));
  }

  public List<DtoPriceList> getAllPriceLists() {
    return repository.findByCompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  private void validate(DtoPriceList d) {
    InputChecks.price(d.getPrice());
    if (d.getUnit() != null
        && !Set.of("adet", "m2", "m²", "mtul", "takim", "takım").contains(d.getUnit()))
      throw ApiException.invalid();
  }
}
