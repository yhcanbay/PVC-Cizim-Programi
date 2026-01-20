package com.yhcanbay.PvcApp.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.yhcanbay.PvcApp.adapter.CompanyUserAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.service.ICompanyUserService;

@Service
public class CompanyUserServiceImpl implements ICompanyUserService {

    @Autowired
    private CompanyUserRepository companyUserRepository;

    private final CompanyUserAdapter adapter = CompanyUserAdapter.getInstance();

    @Override
    public DtoCompanyUser saveCompanyUser(DtoCompanyUser dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCompanyUser cannot be null");
        }
        CompanyUser entity = adapter.createEntity(dto);
        CompanyUser savedEntity = companyUserRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public void deleteCompanyUser(Long id) {
        companyUserRepository.deleteById(id);
    }

    @Override
    public DtoCompanyUser updateCompanyUser(Long id, DtoCompanyUser dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCompanyUser cannot be null");
        }
        Optional<CompanyUser> optional = companyUserRepository.findById(id);
        if (optional.isPresent()) {
            CompanyUser entity = optional.get();
            adapter.updateEntity(dto, entity);
            CompanyUser updatedEntity = companyUserRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }

    @Override
    public List<DtoCompanyUser> getAllCompanyUsers() {
        List<CompanyUser> entities = companyUserRepository.findAll();
        List<DtoCompanyUser> dtos = new ArrayList<>();
        for (CompanyUser entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }
}
