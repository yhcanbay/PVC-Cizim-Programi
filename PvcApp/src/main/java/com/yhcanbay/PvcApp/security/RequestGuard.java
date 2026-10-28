package com.yhcanbay.PvcApp.security;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@RequiredArgsConstructor
public class RequestGuard extends OncePerRequestFilter {
  private final SecuritySettings settings;

  @Override
  protected void doFilterInternal(HttpServletRequest r, HttpServletResponse s, FilterChain chain)
      throws ServletException, IOException {
    s.setHeader("Cache-Control", "no-store");
    s.setHeader("X-Content-Type-Options", "nosniff");
    String origin = r.getHeader("Origin");
    if (origin != null && !origin.equals(settings.origin)) {
      ApiErrors.write(s, 403, "ORIGIN_DENIED");
      return;
    }
    if (settings.secureCookies && !r.isSecure()) {
      ApiErrors.write(s, 403, "HTTPS_REQUIRED");
      return;
    }
    boolean json =
        r.getContentType() != null
            && r.getContentType().toLowerCase(java.util.Locale.ROOT).startsWith("application/json");
    if (json && r.getContentLengthLong() > 1048576) {
      ApiErrors.write(s, 413, "REQUEST_TOO_LARGE");
      return;
    }
    if (json) {
      byte[] bytes = r.getInputStream().readNBytes(1048577);
      if (bytes.length > 1048576) {
        ApiErrors.write(s, 413, "REQUEST_TOO_LARGE");
        return;
      }
      chain.doFilter(
          new HttpServletRequestWrapper(r) {
            @Override
            public ServletInputStream getInputStream() {
              var in = new ByteArrayInputStream(bytes);
              return new ServletInputStream() {
                public int read() {
                  return in.read();
                }

                public boolean isFinished() {
                  return in.available() == 0;
                }

                public boolean isReady() {
                  return true;
                }

                public void setReadListener(ReadListener l) {
                  throw new UnsupportedOperationException();
                }
              };
            }

            @Override
            public BufferedReader getReader() {
              return new BufferedReader(
                  new InputStreamReader(getInputStream(), java.nio.charset.StandardCharsets.UTF_8));
            }
          },
          s);
    } else chain.doFilter(r, s);
  }
}
