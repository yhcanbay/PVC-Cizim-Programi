package com.yhcanbay.PvcApp.controller.impl;

import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IAuthController;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;

import jakarta.validation.Valid;

@RestController
public class AuthController implements IAuthController{

    @Override
    public DtoCompanyUser register(@Valid AuthRequest request) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'register'");
    }

    @Override
    public AuthResponse authenticate(@Valid AuthRequest request) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'authenticate'");
    }

    @Override
    public AuthResponse refresh(RefreshTokenRequest request) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'refresh'");
    }

}
