package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoCustomer;
import com.yhcanbay.PvcApp.entity.Customer;

public class CustomerAdapter implements IBasicAdapter<Customer, DtoCustomer> {

    private static volatile CustomerAdapter instance;

    public static CustomerAdapter getInstance() {
        if (instance == null) {
            synchronized (CustomerAdapter.class) {
                if (instance == null) {
                    instance = new CustomerAdapter();
                }
            }
        }
        return instance;
    }

    private CustomerAdapter() {
    }

    @Override
    public DtoCustomer toDto(Customer entity) {
        if (entity == null) {
            return null;
        }
        return DtoCustomer.builder()
                .customerId(entity.getCustomerId())
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .phoneNumber(entity.getPhoneNumber())
                .companyUserId(entity.getCompanyUser() != null ? entity.getCompanyUser().getCompanyUserId() : null)
                .build();
    }

    @Override
    public Customer createEntity(DtoCustomer dto) {
        if (dto == null) {
            return null;
        }
        return Customer.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .phoneNumber(dto.getPhoneNumber())
                .build();
    }

    @Override
    public void updateEntity(DtoCustomer dto, Customer entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getFirstName()).ifPresent(entity::setFirstName);
        Optional.ofNullable(dto.getLastName()).ifPresent(entity::setLastName);
        Optional.ofNullable(dto.getPhoneNumber()).ifPresent(entity::setPhoneNumber);
    }
}
