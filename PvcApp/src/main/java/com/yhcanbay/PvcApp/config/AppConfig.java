package com.yhcanbay.PvcApp.config;

import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class AppConfig {
  @Bean
  BCryptPasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder(12);
  }

  @Bean
  org.springframework.security.core.userdetails.UserDetailsService userDetailsService(
      com.yhcanbay.PvcApp.repository.CompanyUserRepository users) {
    return name ->
        users
            .findByUsername(name)
            .orElseThrow(
                () ->
                    new org.springframework.security.core.userdetails.UsernameNotFoundException(
                        "Unknown user"));
  }
}
