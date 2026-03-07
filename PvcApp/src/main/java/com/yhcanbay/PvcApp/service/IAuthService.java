package com.yhcanbay.PvcApp.service;

import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;

public interface IAuthService {

    public DtoCompanyUser register(AuthRequest request);

    public AuthResponse authenticate(AuthRequest request);

    AuthResponse refresh(RefreshTokenRequest request);

    void logout(String username);
}
