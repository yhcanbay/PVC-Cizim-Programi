package com.yhcanbay.PvcApp.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.yhcanbay.PvcApp.adapter.PriceListAdapter;
import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.repository.PriceListRepository;
import com.yhcanbay.PvcApp.service.IPriceListService;

@Service
public class PriceListServiceImpl implements IPriceListService {

    @Autowired
    private PriceListRepository priceListRepository;

    private final PriceListAdapter adapter = PriceListAdapter.getInstance();

    @Override
    public DtoPriceList savePriceList(DtoPriceList dtoPriceList) {
        PriceList priceList = adapter.createEntity(dtoPriceList);
        PriceList savedPriceList = priceListRepository.save(priceList);
        return adapter.toDto(savedPriceList);
    }

    @Override
    public void deletePriceList(String value) {
        priceListRepository.deleteById(value);
    }

    @Override
    public DtoPriceList updatePriceList(String value, DtoPriceList dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoPriceList cannot be null");
        }
        Optional<PriceList> optional = priceListRepository.findById(value);
        if (optional.isPresent()) {
            PriceList entity = optional.get();
            adapter.updateEntity(dto, entity);
            PriceList updatedEntity = priceListRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }

    @Override
    public List<DtoPriceList> getAllPriceLists() {
        List<PriceList> entities = priceListRepository.findAll();
        List<DtoPriceList> dtos = new ArrayList<>();
        for (PriceList entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }
}
