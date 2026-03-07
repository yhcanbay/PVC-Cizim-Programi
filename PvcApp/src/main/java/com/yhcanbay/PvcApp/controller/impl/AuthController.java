package com.yhcanbay.PvcApp.controller.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;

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
    @PostMapping("/register")
    public DtoCompanyUser register(@Valid @RequestBody AuthRequest request) {
        return authService.register(request);
    }

    @Override
    @PostMapping("/authenticate")
    public AuthResponse authenticate(@Valid @RequestBody AuthRequest request) {
        return authService.authenticate(request);
    }

    @Override
    @PostMapping("/refresh")
    public AuthResponse refresh(@RequestBody RefreshTokenRequest request) {
        return authService.refresh(request);
    }

    @Override
    @PostMapping("/logout/{username}")
    public void logout(@PathVariable("username") String username) {
        authService.logout(username);
    }

}