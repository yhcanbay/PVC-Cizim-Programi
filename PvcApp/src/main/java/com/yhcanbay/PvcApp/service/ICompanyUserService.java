package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoCompanyUser;

public interface ICompanyUserService {
    DtoCompanyUser saveCompanyUser(DtoCompanyUser dto);

    void deleteCompanyUser(Long id);

    DtoCompanyUser updateCompanyUser(Long id, DtoCompanyUser dto);

    List<DtoCompanyUser> getAllCompanyUsers();
}
