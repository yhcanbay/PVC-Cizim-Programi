package com.yhcanbay.PvcApp.service.impl;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.yhcanbay.PvcApp.adapter.CompanyUserAdapter;
import com.yhcanbay.PvcApp.dto.DtoCompanyUser;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.RefreshToken;
import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.jwt.AuthResponse;
import com.yhcanbay.PvcApp.jwt.JwtService;
import com.yhcanbay.PvcApp.jwt.RefreshTokenRequest;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.repository.RefreshTokenRepository;
import com.yhcanbay.PvcApp.service.IAuthService;

@Service
public class AuthService implements IAuthService {

    @Value("${jwt.refresh.expiration}")
    private long REFRESH_EXPIRATION_TIME;

    @Autowired
    private CompanyUserRepository companyUserRepository;

    private CompanyUserAdapter adapter = CompanyUserAdapter.getInstance();

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationProvider authenticationProvider;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    private RefreshToken createRefreshToken(CompanyUser user) {
        RefreshToken token = new RefreshToken();
        token.setExpireDate(new Date(System.currentTimeMillis() + REFRESH_EXPIRATION_TIME));
        token.setToken(UUID.randomUUID().toString());
        token.setUser(user);

        return token;
    }

    @Override
    public DtoCompanyUser register(AuthRequest request) {

        CompanyUser user = new CompanyUser();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        CompanyUser savedUser = companyUserRepository.save(user);

        DtoCompanyUser dto = adapter.toDto(savedUser);
        return dto;
    }

    @Override
    public AuthResponse authenticate(AuthRequest request) {
        try {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(request.getUsername(),
                    request.getPassword());

            authenticationProvider.authenticate(auth);

            Optional<CompanyUser> optional = companyUserRepository.findByUsername(request.getUsername());

            String accsessToken = jwtService.generateToken(optional.get());

            RefreshToken refreshToken = createRefreshToken(optional.get());
            refreshTokenRepository.save(refreshToken);

            return new AuthResponse(accsessToken, refreshToken.getToken(), optional.get().getCompanyUserId());
        } catch (Exception e) {
            System.out.println("Hata : " + e.getMessage());
        }
        return null;
    }

    @Override
    public AuthResponse refresh(RefreshTokenRequest request) {

        Optional<RefreshToken> optional = refreshTokenRepository.findByToken(request.getRefreshToken());

        if (optional.isEmpty()) {
            System.out.println("Token Bulunamadı...");
            return null;
        }

        RefreshToken refreshToken = optional.get();

        if (!isRefreshTokenExpired(refreshToken)) {
            System.out.println("Token süresi doldu...");
            return null;
        }

        String accsessToken = jwtService.generateToken(refreshToken.getUser());
        RefreshToken newRefreshToken = refreshTokenRepository.save(createRefreshToken(refreshToken.getUser()));

        return new AuthResponse(accsessToken, newRefreshToken.getToken(), refreshToken.getUser().getCompanyUserId());
    }

    private boolean isRefreshTokenExpired(RefreshToken token) {
        return new Date().before(token.getExpireDate());
    }

    @Override
    @Transactional
    public void logout(String username) {
        companyUserRepository.findByUsername(username).ifPresent(user -> {
            refreshTokenRepository.deleteByUser(user);
        });
    }
}
