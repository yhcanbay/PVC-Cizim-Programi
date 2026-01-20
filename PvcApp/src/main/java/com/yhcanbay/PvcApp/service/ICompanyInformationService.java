package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;

public interface ICompanyInformationService {
    DtoCompanyInformation saveCompanyInformation(DtoCompanyInformation dto);

    void deleteCompanyInformation(Long id);

    DtoCompanyInformation updateCompanyInformation(Long id, DtoCompanyInformation dto);

    List<DtoCompanyInformation> getAllCompanyInformation();
}
