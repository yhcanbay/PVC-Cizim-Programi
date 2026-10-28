package com.yhcanbay.PvcApp.jwt;

import com.yhcanbay.PvcApp.repository.AuthSessionRepository;
import com.yhcanbay.PvcApp.security.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  private final JwtService jwt;
  private final AuthSessionRepository sessions;

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    String header = request.getHeader("Authorization");
    if (header != null && header.startsWith("Bearer ")) {
      try {
        var claims = jwt.claims(header.substring(7));
        var session =
            sessions
                .findById(UUID.fromString(claims.get("sid", String.class)))
                .orElseThrow(ApiException::unauthorized);
        var user = session.getUser();
        if (!session.active(Instant.now())
            || !user.getCompanyUserId().toString().equals(claims.getSubject()))
          throw ApiException.unauthorized();
        var principal =
            new CurrentUser.Principal(user.getCompanyUserId(), user.getUsername(), session.getId());
        SecurityContextHolder.getContext()
            .setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, user.getAuthorities()));
        String route = request.getRequestURI();
        if (user.isMustChangePassword()
            && !route.startsWith("/auth/")
            && !route.equals("/logout")
            && !route.equals("/refresh")) {
          ApiErrors.write(response, 403, "PASSWORD_CHANGE_REQUIRED");
          return;
        }
      } catch (Exception e) {
        SecurityContextHolder.clearContext();
      }
    }
    chain.doFilter(request, response);
  }
}
