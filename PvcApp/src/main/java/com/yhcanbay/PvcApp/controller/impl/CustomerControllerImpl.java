package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.ICustomerController;
import com.yhcanbay.PvcApp.dto.DtoCustomer;
import com.yhcanbay.PvcApp.service.ICustomerService;

@RestController
@RequestMapping(path = "/customer")
public class CustomerControllerImpl implements ICustomerController {

    @Autowired
    private ICustomerService customerService;

    @Override
    public DtoCustomer saveCustomer(DtoCustomer dto) {
        return customerService.saveCustomer(dto);
    }

    @Override
    public void deleteCustomer(Long id) {
        customerService.deleteCustomer(id);
    }

    @Override
    public DtoCustomer updateCustomer(Long id, DtoCustomer dto) {
        return customerService.updateCustomer(id, dto);
    }

    @Override
    public List<DtoCustomer> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    @Override
    public DtoCustomer getCustomerById(Long id) {
        return customerService.getByCustomerId(id);
    }

    @Override
    public List<DtoCustomer> getCustomersByFirstName(String firstName) {
        return customerService.getCustomersByFirstName(firstName);
    }
}
