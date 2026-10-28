package com.yhcanbay.PvcApp.security;

import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class LoginRateLimiter {
  private record Window(Instant until, int count) {}

  private final Map<String, Window> windows = new HashMap<>();

  private synchronized Window current(String key) {
    var now = Instant.now();
    windows.entrySet().removeIf(e -> now.isAfter(e.getValue().until()));
    return windows.get(key);
  }

  public synchronized void check(String ip, String username) {
    var account = current("u:" + username);
    var source = current("ip:" + ip);
    if ((account != null && account.count() >= 5)
        || (source != null && source.count() >= 30)
        || windows.size() >= 10000)
      throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "LOGIN_RATE_LIMITED");
    add("ip:" + ip);
  }

  private void add(String key) {
    var w = current(key);
    windows.put(
        key,
        w == null
            ? new Window(Instant.now().plusSeconds(900), 1)
            : new Window(w.until(), w.count() + 1));
  }

  public synchronized void failed(String username) {
    add("u:" + username);
  }

  public synchronized void success(String username) {
    windows.remove("u:" + username);
  }
}
