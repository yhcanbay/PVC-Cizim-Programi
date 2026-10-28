package com.yhcanbay.PvcApp.security;

import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException {
  public final HttpStatus status;
  public final String code;

  public ApiException(HttpStatus status, String code) {
    super(code);
    this.status = status;
    this.code = code;
  }

  public static ApiException missing() {
    return new ApiException(HttpStatus.NOT_FOUND, "RECORD_NOT_FOUND");
  }

  public static ApiException invalid() {
    return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST");
  }

  public static ApiException unauthorized() {
    return new ApiException(HttpStatus.UNAUTHORIZED, "AUTHENTICATION_REQUIRED");
  }
}
