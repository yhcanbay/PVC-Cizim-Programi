package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.security.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class CompanyUserControllerImpl {
  @RequestMapping({"/register", "/companyUser", "/companyUser/**", "/logout/*"})
  public void legacy() {
    throw new ApiException(HttpStatus.GONE, "LEGACY_ENDPOINT_DISABLED");
  }
}
