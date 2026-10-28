package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.CompanyUser;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanyUserRepository extends JpaRepository<CompanyUser, Long> {

  Optional<CompanyUser> findByUsername(String username);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from CompanyUser u where u.username=:username")
  Optional<CompanyUser> lockedByUsername(@Param("username") String username);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from CompanyUser u where u.companyUserId=:id")
  Optional<CompanyUser> lockedById(@Param("id") long id);
}
