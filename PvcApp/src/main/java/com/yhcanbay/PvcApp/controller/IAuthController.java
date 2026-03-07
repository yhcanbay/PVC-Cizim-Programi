package com.yhcanbay.PvcApp.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;

import jakarta.validation.Valid;

public interface IAuthController {

    public DtoCompanyUser register(@Valid @RequestBody AuthRequest request);

    public AuthResponse authenticate(@Valid @RequestBody AuthRequest request);

    public AuthResponse refresh(@RequestBody RefreshTokenRequest request);

    public void logout(@PathVariable("username") String username);
}
