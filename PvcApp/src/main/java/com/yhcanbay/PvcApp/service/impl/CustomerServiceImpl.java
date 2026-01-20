package com.yhcanbay.PvcApp.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.yhcanbay.PvcApp.adapter.CustomerAdapter;
import com.yhcanbay.PvcApp.dto.DtoCustomer;
import com.yhcanbay.PvcApp.entity.Customer;
import com.yhcanbay.PvcApp.repository.CustomerRepository;
import com.yhcanbay.PvcApp.service.ICustomerService;

@Service
public class CustomerServiceImpl implements ICustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    private final CustomerAdapter adapter = CustomerAdapter.getInstance();

    @Override
    public DtoCustomer saveCustomer(DtoCustomer dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCustomer cannot be null");
        }
        Customer entity = adapter.createEntity(dto);
        Customer savedEntity = customerRepository.save(entity);
        return adapter.toDto(savedEntity);
    }

    @Override
    public void deleteCustomer(Long id) {
        customerRepository.deleteById(id);
    }

    @Override
    public DtoCustomer updateCustomer(Long id, DtoCustomer dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DtoCustomer cannot be null");
        }
        Optional<Customer> optional = customerRepository.findById(id);
        if (optional.isPresent()) {
            Customer entity = optional.get();
            adapter.updateEntity(dto, entity);
            Customer updatedEntity = customerRepository.save(entity);
            return adapter.toDto(updatedEntity);
        }
        return null;
    }

    @Override
    public List<DtoCustomer> getAllCustomers() {
        List<Customer> entities = customerRepository.findAll();
        List<DtoCustomer> dtos = new ArrayList<>();
        for (Customer entity : entities) {
            dtos.add(adapter.toDto(entity));
        }
        return dtos;
    }
}
