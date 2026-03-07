package com.yhcanbay.PvcApp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.yhcanbay.PvcApp.entity.CompanyUser;

import com.yhcanbay.PvcApp.entity.RefreshToken;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByToken(String refreshToken);

    void deleteByUser(CompanyUser user);

}
