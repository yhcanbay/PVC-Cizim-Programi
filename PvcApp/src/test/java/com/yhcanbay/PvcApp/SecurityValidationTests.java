package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.security.*;
import java.nio.file.*;
import java.util.*;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.interactive.action.PDActionJavaScript;
import org.junit.jupiter.api.Test;

class SecurityValidationTests {
  @Test
  void retainsExplicitLegacyDrawingCompatibilityWithoutAcceptingUnknownTypes() {
    String legacy =
        "{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":500,\"yukseklik\":500,\"profilSerisi\":\"WINAS_70\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":500,\"yukseklik\":500,\"dolguTipi\":\"CAM\"}}";
    var dto = DtoPvcMeasure.builder().en(500).boy(500).quantity(1).drawingData(legacy).build();
    var validator = new DrawingValidator();
    assertDoesNotThrow(() -> validator.validate(dto));
    dto.setDrawingData(legacy.replace("\"CAM\"", "\"SCRIPT\""));
    assertThrows(ApiException.class, () -> validator.validate(dto));
    dto.setDrawingData(legacy.replace("500", "18446744073709552116"));
    assertThrows(ApiException.class, () -> validator.validate(dto));
  }

  @Test
  void validatesJwtIssuerAudienceSignatureAndSessionDeadline() {
    byte[] secret = new byte[48];
    new java.security.SecureRandom().nextBytes(secret);
    var service =
        new com.yhcanbay.PvcApp.jwt.JwtService(Base64.getEncoder().encodeToString(secret));
    var user = new com.yhcanbay.PvcApp.entity.CompanyUser();
    user.setCompanyUserId(42L);
    var session = new com.yhcanbay.PvcApp.entity.AuthSession();
    session.setId(UUID.randomUUID());
    session.setUser(user);
    session.setExpiresAt(java.time.Instant.now().plusSeconds(60));
    var expiration = service.expiration(session);
    assertFalse(expiration.isAfter(session.getExpiresAt()));
    var claims = service.claims(service.generateToken(session, expiration));
    assertEquals("42", claims.getSubject());
    assertEquals(session.getId().toString(), claims.get("sid"));
    assertNull(claims.get("role"));
    var key = io.jsonwebtoken.security.Keys.hmacShaKeyFor(secret);
    String wrongIssuer =
        io.jsonwebtoken.Jwts.builder()
            .subject("42")
            .issuer("other")
            .audience()
            .add("pvc-web")
            .and()
            .expiration(new java.util.Date(System.currentTimeMillis() + 60000))
            .signWith(key, io.jsonwebtoken.Jwts.SIG.HS256)
            .compact();
    assertThrows(io.jsonwebtoken.JwtException.class, () -> service.claims(wrongIssuer));
    String wrongAudience =
        io.jsonwebtoken.Jwts.builder()
            .subject("42")
            .issuer("pvc-app")
            .audience()
            .add("other")
            .and()
            .expiration(new java.util.Date(System.currentTimeMillis() + 60000))
            .signWith(key, io.jsonwebtoken.Jwts.SIG.HS256)
            .compact();
    assertThrows(io.jsonwebtoken.JwtException.class, () -> service.claims(wrongAudience));
    assertThrows(
        io.jsonwebtoken.JwtException.class,
        () ->
            service.claims(
                service.generateToken(session, java.time.Instant.now().minusSeconds(1))));
    assertThrows(
        IllegalStateException.class,
        () ->
            new com.yhcanbay.PvcApp.jwt.JwtService(
                Base64.getEncoder().encodeToString(new byte[8])));
  }

  @Test
  void rejectsInsecureProductionConfiguration() {
    var environment = new org.springframework.mock.env.MockEnvironment();
    environment.setActiveProfiles("prod");
    assertThrows(
        IllegalStateException.class,
        () ->
            new SecuritySettings(
                "http://public.example.com", false, "DatabaseTestStrong123!", environment));
    assertThrows(
        IllegalStateException.class,
        () ->
            new SecuritySettings(
                "https://public.example.com", false, "DatabaseTestStrong123!", environment));
    assertDoesNotThrow(
        () ->
            new SecuritySettings(
                "https://public.example.com", true, "DatabaseTestStrong123!", environment));
  }

  @Test
  void rejectsPasswordsThatWouldBeSilentlyTruncated() {
    assertThrows(ApiException.class, () -> PasswordPolicy.validate("short"));
    assertThrows(ApiException.class, () -> PasswordPolicy.validate("\u0131".repeat(40)));
    assertEquals("company_name", PasswordPolicy.username(" Company_Name "));
    assertDoesNotThrow(() -> PasswordPolicy.validate("A strong password 123!"));
  }

  @Test
  void validatesRealPdfAndRejectsActiveContentAndSpoofedFiles() throws Exception {
    Path dir = Files.createTempDirectory("pvc-pdf-test"), file = dir.resolve("test.pdf");
    try {
      Files.writeString(file, "not a PDF");
      assertThrows(ApiException.class, () -> PdfFiles.validate(file));
      try (var doc = new PDDocument()) {
        doc.addPage(new PDPage());
        doc.save(file.toFile());
      }
      assertDoesNotThrow(() -> PdfFiles.validate(file));
      try (var doc = new PDDocument()) {
        doc.addPage(new PDPage());
        doc.getDocumentCatalog().setOpenAction(new PDActionJavaScript("app.alert('blocked')"));
        doc.save(file.toFile());
      }
      assertThrows(ApiException.class, () -> PdfFiles.validate(file));
      assertThrows(java.io.IOException.class, () -> PdfFiles.resolve(dir, "../outside.pdf"));
    } finally {
      Files.deleteIfExists(file);
      Files.deleteIfExists(dir);
    }
  }

  @Test
  void boundsDrawingStructureAndNumbers() {
    var validator = new DrawingValidator();
    var dto = DtoPvcMeasure.builder().en(-1).boy(1000).quantity(-1).drawingData("{}").build();
    assertThrows(ApiException.class, () -> validator.validate(dto));
    dto.setEn(1000);
    dto.setQuantity(1);
    dto.setDrawingData("[".repeat(50) + "]".repeat(50));
    assertThrows(ApiException.class, () -> validator.validate(dto));
  }
}
