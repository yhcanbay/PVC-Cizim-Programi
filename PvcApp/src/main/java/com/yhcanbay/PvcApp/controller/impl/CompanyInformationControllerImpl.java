package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.ICompanyInformationController;
import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;
import com.yhcanbay.PvcApp.service.ICompanyInformationService;

@RestController
@RequestMapping(path = "/company-information")
public class CompanyInformationControllerImpl implements ICompanyInformationController {

    @Autowired
    private ICompanyInformationService companyInformationService;

    @Override
    public DtoCompanyInformation saveCompanyInformation(DtoCompanyInformation dto) {
        return companyInformationService.saveCompanyInformation(dto);
    }

    @Override
    public void deleteCompanyInformation(Long id) {
        companyInformationService.deleteCompanyInformation(id);
    }

    @Override
    public DtoCompanyInformation updateCompanyInformation(Long id, DtoCompanyInformation dto) {
        return companyInformationService.updateCompanyInformation(id, dto);
    }

    @Override
    public List<DtoCompanyInformation> getAllCompanyInformation() {
        return companyInformationService.getAllCompanyInformation();
    }
}
