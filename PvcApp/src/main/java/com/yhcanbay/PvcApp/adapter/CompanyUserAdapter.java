package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.entity.CompanyUser;

public class CompanyUserAdapter implements IBasicAdapter<CompanyUser, DtoCompanyUser> {

    private static volatile CompanyUserAdapter instance;

    public static CompanyUserAdapter getInstance() {
        if (instance == null) {
            synchronized (CompanyUserAdapter.class) {
                if (instance == null) {
                    instance = new CompanyUserAdapter();
                }
            }
        }
        return instance;
    }

    private CompanyUserAdapter() {
    }

    @Override
    public DtoCompanyUser toDto(CompanyUser entity) {
        if (entity == null) {
            return null;
        }
        return DtoCompanyUser.builder()
                .companyuserId(entity.getCompanyuserId())
                .userName(entity.getUserName())
                .password(entity.getPassword())
                .build();
    }

    @Override
    public CompanyUser createEntity(DtoCompanyUser dto) {
        if (dto == null) {
            return null;
        }
        CompanyUser entity = new CompanyUser();
        entity.setUserName(dto.getUserName());
        entity.setPassword(dto.getPassword());
        return entity;
    }

    @Override
    public void updateEntity(DtoCompanyUser dto, CompanyUser entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getUserName()).ifPresent(entity::setUserName);
        Optional.ofNullable(dto.getPassword()).ifPresent(entity::setPassword);
    }
}
