package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Entity
@Table(name = "refresh_token")
@Getter
@Setter
@NoArgsConstructor
public class RefreshToken {
  @Id private UUID id;

  @Column(nullable = false, length = 64)
  private String tokenHash;

  @ManyToOne(optional = false)
  @JoinColumn(name = "session_id", nullable = false)
  private AuthSession session;

  @Column(nullable = false)
  private Instant expiresAt;

  private Instant usedAt;
}
