package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.RefreshToken;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {}
