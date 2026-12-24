package com.yhcanbay.PvcApp.config;

import com.yhcanbay.PvcApp.jwt.JwtAuthenticationFilter;
import com.yhcanbay.PvcApp.security.*;
import jakarta.servlet.DispatcherType;
import java.util.List;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.*;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.session.NullAuthenticatedSessionStrategy;
import org.springframework.security.web.csrf.*;
import org.springframework.web.cors.*;

@Configuration
@EnableMethodSecurity
public class WebConfig {
  @Bean
  SecurityFilterChain security(
      HttpSecurity http, JwtAuthenticationFilter jwt, SecuritySettings settings, RequestGuard guard)
      throws Exception {
    var csrf = new CookieCsrfTokenRepository();
    csrf.setCookieCustomizer(
        c -> c.httpOnly(false).secure(settings.secureCookies).sameSite("Lax").path("/"));
    var handler = new CsrfTokenRequestAttributeHandler();
    http.logout(c -> c.disable())
        .formLogin(c -> c.disable())
        .httpBasic(c -> c.disable())
        .requestCache(c -> c.disable())
        .csrf(
            c ->
                c.csrfTokenRepository(csrf)
                    .csrfTokenRequestHandler(handler)
                    // Every request carries its own login, which Spring would take for a new one and
                    // drop the CSRF cookie. Requests sent at the same time then failed with 403.
                    .sessionAuthenticationStrategy(new NullAuthenticatedSessionStrategy())
                    .ignoringRequestMatchers("/register", "/companyUser/**", "/logout/*"))
        .cors(c -> c.configurationSource(cors(settings)))
        .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            c ->
                c.dispatcherTypeMatchers(DispatcherType.ERROR)
                    .permitAll()
                    .requestMatchers(
                        "/authenticate",
                        "/refresh",
                        "/logout",
                        "/auth/csrf",
                        "/actuator/health",
                        "/register",
                        "/companyUser/**",
                        "/logout/*")
                    .permitAll()
                    .requestMatchers("/admin/**")
                    .hasRole("SYSTEM_ADMIN")
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(
            c ->
                c.authenticationEntryPoint(
                        (r, s, e) -> ApiErrors.write(s, 401, "AUTHENTICATION_REQUIRED"))
                    .accessDeniedHandler(
                        (r, s, e) ->
                            ApiErrors.write(
                                s,
                                403,
                                e instanceof CsrfException ? "CSRF_INVALID" : "ACCESS_DENIED")))
        .addFilterBefore(guard, CsrfFilter.class)
        .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class);
    return http.build();
  }

  private CorsConfigurationSource cors(SecuritySettings settings) {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of(settings.origin));
    c.setAllowCredentials(true);
    c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    c.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-XSRF-TOKEN"));
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", c);
    return source;
  }

  @Bean
  org.springframework.boot.web.servlet.FilterRegistrationBean<JwtAuthenticationFilter>
      jwtRegistration(JwtAuthenticationFilter f) {
    var b = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(f);
    b.setEnabled(false);
    return b;
  }

  @Bean
  org.springframework.boot.web.servlet.FilterRegistrationBean<RequestGuard> guardRegistration(
      RequestGuard f) {
    var b = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(f);
    b.setEnabled(false);
    return b;
  }
}
