package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.util.Collection;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

@Entity
@Table(name = "company_user")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class CompanyUser implements UserDetails {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long companyUserId;

  @OneToMany(mappedBy = "companyUser")
  private List<Customer> customers;

  @OneToOne(mappedBy = "companyUser")
  private CompanyInformation companyInformation;

  @OneToMany(mappedBy = "companyUser")
  private List<PriceList> priceLists;

  @OneToMany(mappedBy = "companyUser")
  private List<FinanceEntry> financeEntries;

  @Column(nullable = false, unique = true, length = 64)
  private String username;

  private String password;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 32)
  private UserRole role = UserRole.COMPANY_USER;

  @Column(nullable = false)
  private boolean enabled = true;

  @Column(nullable = false)
  private boolean mustChangePassword = true;

  @Override
  public boolean isEnabled() {
    return enabled;
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return List.of(
        new org.springframework.security.core.authority.SimpleGrantedAuthority(
            "ROLE_" + role.name()));
  }

  @Override
  public String getUsername() {
    return username;
  }
}
