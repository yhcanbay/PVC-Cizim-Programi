package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Entity
@Table(name = "auth_session")
@Getter
@Setter
@NoArgsConstructor
public class AuthSession {
  @Id private UUID id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private CompanyUser user;

  @Column(nullable = false)
  private Instant createdAt;

  @Column(nullable = false)
  private Instant expiresAt;

  private Instant revokedAt;

  public boolean active(Instant now) {
    return revokedAt == null && now.isBefore(expiresAt) && user.isEnabled();
  }
}
