package com.yhcanbay.PvcApp.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;

import jakarta.validation.Valid;

public interface IAuthController {

    @PostMapping("/register")
    public DtoCompanyUser register(@Valid @RequestBody AuthRequest request);

    @PostMapping("/authenticate")
    public AuthResponse authenticate(@Valid @RequestBody AuthRequest request);

    @PostMapping("/refresh")
    public AuthResponse refresh(@RequestBody RefreshTokenRequest request);
}
