package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;
import com.yhcanbay.PvcApp.entity.CompanyInformation;

public class CompanyInformationAdapter implements IBasicAdapter<CompanyInformation, DtoCompanyInformation> {

    private static volatile CompanyInformationAdapter instance;

    public static CompanyInformationAdapter getInstance() {
        if (instance == null) {
            synchronized (CompanyInformationAdapter.class) {
                if (instance == null) {
                    instance = new CompanyInformationAdapter();
                }
            }
        }
        return instance;
    }

    private CompanyInformationAdapter() {
    }

    @Override
    public DtoCompanyInformation toDto(CompanyInformation entity) {
        if (entity == null) {
            return null;
        }
        return DtoCompanyInformation.builder()
                .companyInformationId(entity.getCompanyInformationId())
                .companyName(entity.getCompanyName())
                .companyPhoneNumber(entity.getCompanyPhoneNumber())
                .companyAddress(entity.getCompanyAddress())
                .build();
    }

    @Override
    public CompanyInformation createEntity(DtoCompanyInformation dto) {
        if (dto == null) {
            return null;
        }
        return CompanyInformation.builder()
                .companyName(dto.getCompanyName())
                .companyPhoneNumber(dto.getCompanyPhoneNumber())
                .companyAddress(dto.getCompanyAddress())
                .build();
    }

    @Override
    public void updateEntity(DtoCompanyInformation dto, CompanyInformation entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getCompanyName()).ifPresent(entity::setCompanyName);
        Optional.ofNullable(dto.getCompanyPhoneNumber()).ifPresent(entity::setCompanyPhoneNumber);
        Optional.ofNullable(dto.getCompanyAddress()).ifPresent(entity::setCompanyAddress);
    }
}
