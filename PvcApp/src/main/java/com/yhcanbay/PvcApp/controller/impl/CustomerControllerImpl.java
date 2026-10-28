package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.service.ICustomerService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customer")
@RequiredArgsConstructor
public class CustomerControllerImpl {
  private final ICustomerService customerService;

  @PostMapping("/save")
  public DtoCustomer create(@RequestBody WriteRequests.CustomerCreate d) {
    return customerService.saveCustomer(d.dto());
  }

  @PutMapping("/update/{id}")
  public DtoCustomer update(@PathVariable Long id, @RequestBody WriteRequests.CustomerUpdate d) {
    return customerService.updateCustomer(id, d.dto());
  }

  @DeleteMapping("/delete/{id}")
  public void delete(@PathVariable Long id) {
    customerService.deleteCustomer(id);
  }

  @GetMapping("/getAll")
  public List<DtoCustomer> get0() {
    return customerService.getAllCustomers();
  }

  @GetMapping("/getById/{id}")
  public DtoCustomer get1(@PathVariable Long id) {
    return customerService.getByCustomerId(id);
  }

  @GetMapping("/getByFirstName/{firstName}")
  public List<DtoCustomer> get2(@PathVariable String firstName) {
    return customerService.getCustomersByFirstName(firstName);
  }
}
