package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoCustomer;

public interface ICustomerService {
    DtoCustomer saveCustomer(DtoCustomer dto);

    void deleteCustomer(Long id);

    DtoCustomer updateCustomer(Long id, DtoCustomer dto);

    List<DtoCustomer> getAllCustomers();

    DtoCustomer getByCustomerId(Long id);

    List<DtoCustomer> getCustomersByFirstName(String firstName);
}
