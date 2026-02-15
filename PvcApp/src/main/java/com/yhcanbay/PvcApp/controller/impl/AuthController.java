package com.yhcanbay.PvcApp.controller.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IAuthController;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;
import com.yhcanbay.PvcApp.service.IAuthService;

import jakarta.validation.Valid;

@RestController
public class AuthController implements IAuthController {

    @Autowired
    private IAuthService authService;

    @Override
    public DtoCompanyUser register(@Valid AuthRequest request) {
        return authService.register(request);
    }

    @Override
    public AuthResponse authenticate(@Valid AuthRequest request) {
        return authService.authenticate(request);
    }

    @Override
    public AuthResponse refresh(RefreshTokenRequest request) {
        return authService.refresh(request);
    }

}
