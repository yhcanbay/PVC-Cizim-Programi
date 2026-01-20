package com.yhcanbay.PvcApp.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.yhcanbay.PvcApp.adapter.CompanyInformationAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;
import com.yhcanbay.PvcApp.entity.CompanyInformation;
import com.yhcanbay.PvcApp.repository.CompanyInformationRepository;
import com.yhcanbay.PvcApp.service.ICompanyInformationService;

@Service
public class CompanyInformationServiceImpl implements ICompanyInformationService {

    @Autowired
    private CompanyInformationRepository companyInformationRepository;

    private final CompanyInformationAdapter adapter = CompanyInformationAdapter.getInstance();

    @Override
    public DtoCompanyInformation saveCompanyInformation(DtoCompanyInformation dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCompanyInformation cannot be null");
        }
        CompanyInformation entity = adapter.createEntity(dto);
        CompanyInformation savedEntity = companyInformationRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public void deleteCompanyInformation(Long id) {
        companyInformationRepository.deleteById(id);
    }

    @Override
    public DtoCompanyInformation updateCompanyInformation(Long id, DtoCompanyInformation dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCompanyInformation cannot be null");
        }
        Optional<CompanyInformation> optional = companyInformationRepository.findById(id);
        if (optional.isPresent()) {
            CompanyInformation entity = optional.get();
            adapter.updateEntity(dto, entity);
            CompanyInformation updatedEntity = companyInformationRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null; // Or throw exception
    }

    @Override
    public List<DtoCompanyInformation> getAllCompanyInformation() {
        List<CompanyInformation> entities = companyInformationRepository.findAll();
        List<DtoCompanyInformation> dtos = new ArrayList<>();
        for (CompanyInformation entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }
}
