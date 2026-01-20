package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoCompanyInformation;

public interface ICompanyInformationController {

    @PostMapping("/save")
    DtoCompanyInformation saveCompanyInformation(@RequestBody DtoCompanyInformation dto);

    @DeleteMapping("/delete/{id}")
    void deleteCompanyInformation(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoCompanyInformation updateCompanyInformation(@PathVariable(name = "id") Long id,
            @RequestBody DtoCompanyInformation dto);

    @GetMapping("/getAll")
    List<DtoCompanyInformation> getAllCompanyInformation();
}
