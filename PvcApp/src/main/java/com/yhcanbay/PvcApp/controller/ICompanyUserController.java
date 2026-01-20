package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoCompanyUser;

public interface ICompanyUserController {

    @PostMapping("/save")
    DtoCompanyUser saveCompanyUser(@RequestBody DtoCompanyUser dto);

    @DeleteMapping("/delete/{id}")
    void deleteCompanyUser(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoCompanyUser updateCompanyUser(@PathVariable(name = "id") Long id, @RequestBody DtoCompanyUser dto);

    @GetMapping("/getAll")
    List<DtoCompanyUser> getAllCompanyUsers();
}
