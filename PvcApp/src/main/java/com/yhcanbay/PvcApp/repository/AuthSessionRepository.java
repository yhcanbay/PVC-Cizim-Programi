package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.AuthSession;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface AuthSessionRepository extends JpaRepository<AuthSession, UUID> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select s from AuthSession s where s.id=:id")
  Optional<AuthSession> locked(@Param("id") UUID id);

  List<AuthSession> findByUser_CompanyUserId(long userId);
}
