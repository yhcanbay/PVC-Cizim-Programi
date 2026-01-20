package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.ICompanyUserController;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.service.ICompanyUserService;

@RestController
@RequestMapping(path = "/company-user")
public class CompanyUserControllerImpl implements ICompanyUserController {

    @Autowired
    private ICompanyUserService companyUserService;

    @Override
    public DtoCompanyUser saveCompanyUser(DtoCompanyUser dto) {
        return companyUserService.saveCompanyUser(dto);
    }

    @Override
    public void deleteCompanyUser(Long id) {
        companyUserService.deleteCompanyUser(id);
    }

    @Override
    public DtoCompanyUser updateCompanyUser(Long id, DtoCompanyUser dto) {
        return companyUserService.updateCompanyUser(id, dto);
    }

    @Override
    public List<DtoCompanyUser> getAllCompanyUsers() {
        return companyUserService.getAllCompanyUsers();
    }
}
