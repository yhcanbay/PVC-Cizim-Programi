package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoCustomer;

public interface ICustomerController {

    @PostMapping("/save")
    DtoCustomer saveCustomer(@RequestBody DtoCustomer dto);

    @DeleteMapping("/delete/{id}")
    void deleteCustomer(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoCustomer updateCustomer(@PathVariable(name = "id") Long id, @RequestBody DtoCustomer dto);

    @GetMapping("/getAll")
    List<DtoCustomer> getAllCustomers();

    @GetMapping("/getById/{id}")
    DtoCustomer getCustomerById(@PathVariable(name = "id") Long id);

    @GetMapping("/getByFirstName/{firstName}")
    List<DtoCustomer> getCustomersByFirstName(@PathVariable(name = "firstName") String firstName);
}
