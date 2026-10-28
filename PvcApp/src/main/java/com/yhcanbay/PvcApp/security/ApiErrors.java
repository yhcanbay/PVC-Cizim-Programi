package com.yhcanbay.PvcApp.security;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.*;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class ApiErrors {
  public static void write(HttpServletResponse r, int status, String code) throws IOException {
    r.setStatus(status);
    r.setContentType("application/json");
    r.setHeader("Cache-Control", "no-store");
    r.getWriter().write("{\"status\":" + status + ",\"code\":\"" + code + "\"}");
  }

  @ExceptionHandler(ApiException.class)
  ResponseEntity<?> known(ApiException e) {
    var response = ResponseEntity.status(e.status);
    if (e.status.value() == 429) response.header("Retry-After", "900");
    return response.body(Map.of("status", e.status.value(), "code", e.code));
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<?> conflict() {
    return ResponseEntity.status(409).body(Map.of("status", 409, "code", "RECORD_CONFLICT"));
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  ResponseEntity<?> large() {
    return ResponseEntity.status(413).body(Map.of("status", 413, "code", "REQUEST_TOO_LARGE"));
  }

  @ExceptionHandler({
    IllegalArgumentException.class,
    java.time.DateTimeException.class,
    org.springframework.http.converter.HttpMessageNotReadableException.class,
    org.springframework.web.bind.MethodArgumentNotValidException.class,
    org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class,
    org.springframework.web.multipart.support.MissingServletRequestPartException.class,
    org.springframework.web.bind.MissingServletRequestParameterException.class
  })
  ResponseEntity<?> invalid() {
    return ResponseEntity.badRequest().body(Map.of("status", 400, "code", "INVALID_REQUEST"));
  }

  @ExceptionHandler({
    org.springframework.web.servlet.resource.NoResourceFoundException.class,
    org.springframework.web.servlet.NoHandlerFoundException.class
  })
  ResponseEntity<?> missing() {
    return ResponseEntity.status(404).body(Map.of("status", 404, "code", "RECORD_NOT_FOUND"));
  }

  @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class)
  ResponseEntity<?> method() {
    return ResponseEntity.status(405).body(Map.of("status", 405, "code", "METHOD_NOT_ALLOWED"));
  }

  @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class)
  ResponseEntity<?> media() {
    return ResponseEntity.status(415).body(Map.of("status", 415, "code", "UNSUPPORTED_MEDIA_TYPE"));
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<?> unexpected(Exception e) {
    String id = UUID.randomUUID().toString();
    LoggerFactory.getLogger(ApiErrors.class)
        .error("event=server_error requestId={} type={}", id, e.getClass().getSimpleName());
    return ResponseEntity.internalServerError()
        .body(Map.of("status", 500, "code", "INTERNAL_ERROR", "requestId", id));
  }
}
