package com.yhcanbay.PvcApp.entity;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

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

    private String username;

    private String password;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getUsername() {
        return username;
    }
}
