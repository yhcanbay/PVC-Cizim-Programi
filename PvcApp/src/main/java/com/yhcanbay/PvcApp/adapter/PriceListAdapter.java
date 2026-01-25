package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.PriceList;

public class PriceListAdapter implements IBasicAdapter<PriceList, DtoPriceList> {

    private static volatile PriceListAdapter instance;

    public static PriceListAdapter getInstance() {
        if (instance == null) {
            synchronized (PriceListAdapter.class) {
                if (instance == null) {
                    instance = new PriceListAdapter();
                }
            }
        }
        return instance;
    }

    private PriceListAdapter() {
    }

    @Override
    public DtoPriceList toDto(PriceList entity) {
        if (entity == null) {
            return null;
        }
        return DtoPriceList.builder()
                .value(entity.getValue())
                .price(entity.getPrice())
                .unit(entity.getUnit())
                .companyUserId(entity.getCompanyUser() != null ? entity.getCompanyUser().getCompanyUserId() : null)
                .build();
    }

    @Override
    public PriceList createEntity(DtoPriceList dto) {
        if (dto == null) {
            return null;
        }
        PriceList entity = new PriceList();
        entity.setValue(dto.getValue());
        entity.setPrice(dto.getPrice());
        entity.setUnit(dto.getUnit());
        if (dto.getCompanyUserId() != null) {
            CompanyUser companyUser = new CompanyUser();
            companyUser.setCompanyUserId(dto.getCompanyUserId());
            entity.setCompanyUser(companyUser);
        }
        return entity;
    }

    @Override
    public void updateEntity(DtoPriceList dto, PriceList entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getValue()).ifPresent(entity::setValue);
        if (dto.getPrice() != 0.0f) {
            entity.setPrice(dto.getPrice());
        }
        Optional.ofNullable(dto.getUnit()).ifPresent(entity::setUnit);
        if (dto.getCompanyUserId() != null) {
            CompanyUser companyUser = new CompanyUser();
            companyUser.setCompanyUserId(dto.getCompanyUserId());
            entity.setCompanyUser(companyUser);
        }
    }
}
