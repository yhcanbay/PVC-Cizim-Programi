package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.fasterxml.jackson.databind.*;
import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.repository.*;
import com.yhcanbay.PvcApp.starter.PvcAppApplication;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@EnabledIfEnvironmentVariable(named = "TEST_DB_URL", matches = ".*")
@SpringBootTest(
    classes = PvcAppApplication.class,
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {
      "spring.profiles.active=dev",
      "app.public-origin=http://127.0.0.1:5173",
      "app.auth.secure-cookies=false",
      "INITIAL_ADMIN_USERNAME=test_admin",
      "INITIAL_ADMIN_PASSWORD=InitialAdminTest123!",
      "app.migration.baseline-approved=false",
      "logging.level.root=WARN",
      "logging.level.org.springframework.web=WARN"
    })
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class SecurityIntegrationTests {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry p) {
    String url = System.getenv("TEST_DB_URL");
    if (url == null || !url.matches("jdbc:postgresql://[^/]+/[^?]*(test|security)[^?]*"))
      throw new IllegalStateException(
          "An explicitly named disposable PostgreSQL test database is required");
    p.add("spring.datasource.url", () -> url);
  }

  @LocalServerPort int port;
  @Autowired AuthSessionRepository sessions;
  @Autowired CompanyUserRepository users;
  static final ObjectMapper JSON = new ObjectMapper();
  static final String INITIAL = "InitialCompanyTest123!", CHANGED = "ChangedCompanyTest123!";
  static String adminPassword = "InitialAdminTest123!";

  record Reply(int status, JsonNode json, byte[] bytes, HttpHeaders headers) {}

  class Client {
    String token;
    final Map<String, String> cookies = new HashMap<>();
    final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    Reply send(String method, String path, Object body, boolean csrf) throws Exception {
      String anti = null;
      if (csrf) anti = send("GET", "/auth/csrf", null, false).json.path("token").asText();
      var b =
          HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
              .timeout(Duration.ofSeconds(20))
              .header("Origin", "http://127.0.0.1:5173");
      if (token != null) b.header("Authorization", "Bearer " + token);
      if (!cookies.isEmpty())
        b.header(
            "Cookie",
            cookies.entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(java.util.stream.Collectors.joining("; ")));
      if (anti != null) b.header("X-XSRF-TOKEN", anti);
      byte[] data = body == null ? new byte[0] : JSON.writeValueAsBytes(body);
      if (body != null) b.header("Content-Type", "application/json");
      var response =
          http.send(
              b.method(method, HttpRequest.BodyPublishers.ofByteArray(data)).build(),
              HttpResponse.BodyHandlers.ofByteArray());
      for (String value : response.headers().allValues("set-cookie")) {
        String[] pair = value.split(";", 2)[0].split("=", 2);
        if (pair.length == 2) {
          if (value.toLowerCase(Locale.ROOT).contains("max-age=0")) cookies.remove(pair[0]);
          else cookies.put(pair[0], pair[1]);
        }
      }
      JsonNode json =
          response.body().length == 0
              ? JSON.createObjectNode()
              : response.headers().firstValue("content-type").orElse("").contains("json")
                  ? JSON.readTree(response.body())
                  : JSON.createObjectNode();
      return new Reply(response.statusCode(), json, response.body(), response.headers());
    }

    Reply get(String path) throws Exception {
      return send("GET", path, null, false);
    }

    Reply write(String method, String path, Object body) throws Exception {
      return send(method, path, body, true);
    }

    void login(String name, String password) throws Exception {
      var r = write("POST", "/authenticate", Map.of("username", name, "password", password));
      assertEquals(200, r.status, r.json.toString());
      assertFalse(r.json.has("refreshToken"));
      token = r.json.path("accessToken").asText();
      assertFalse(token.isEmpty());
    }

    void change(String old) throws Exception {
      assertEquals(
          204,
          write("PUT", "/auth/password", Map.of("currentPassword", old, "newPassword", CHANGED))
              .status);
      token = null;
    }

    Client copy() {
      var c = new Client();
      c.token = token;
      c.cookies.putAll(cookies);
      return c;
    }

    Reply upload(long jobId, byte[] pdf, String mime) throws Exception {
      String csrf = send("GET", "/auth/csrf", null, false).json.path("token").asText();
      String boundary = "pvc-" + UUID.randomUUID();
      var out = new java.io.ByteArrayOutputStream();
      for (var e :
          Map.of(
                  "jobId",
                  Long.toString(jobId),
                  "subtotal",
                  "100",
                  "kdvAmount",
                  "20",
                  "total",
                  "120")
              .entrySet())
        out.write(
            ("--"
                    + boundary
                    + "\r\nContent-Disposition: form-data; name=\""
                    + e.getKey()
                    + "\"\r\n\r\n"
                    + e.getValue()
                    + "\r\n")
                .getBytes(StandardCharsets.UTF_8));
      out.write(
          ("--"
                  + boundary
                  + "\r\n"
                  + "Content-Disposition: form-data; name=\"file\"; filename=\"test.pdf\"\r\n"
                  + "Content-Type: "
                  + mime
                  + "\r\n\r\n")
              .getBytes(StandardCharsets.UTF_8));
      out.write(pdf);
      out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
      var request =
          HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/saved-quote/save"))
              .timeout(Duration.ofSeconds(20))
              .header("Origin", "http://127.0.0.1:5173")
              .header("Authorization", "Bearer " + token)
              .header("X-XSRF-TOKEN", csrf)
              .header("Content-Type", "multipart/form-data; boundary=" + boundary)
              .header(
                  "Cookie",
                  cookies.entrySet().stream()
                      .map(e -> e.getKey() + "=" + e.getValue())
                      .collect(java.util.stream.Collectors.joining("; ")))
              .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
              .build();
      var response = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
      return new Reply(
          response.statusCode(),
          response.body().length == 0 ? JSON.createObjectNode() : JSON.readTree(response.body()),
          response.body(),
          response.headers());
    }
  }

  Client admin() throws Exception {
    var c = new Client();
    c.login("test_admin", adminPassword);
    return c;
  }

  long account(Client admin, String name) throws Exception {
    var r =
        admin.write("POST", "/admin/company-users", Map.of("username", name, "password", INITIAL));
    assertEquals(201, r.status, r.json.toString());
    assertEquals("COMPANY_USER", r.json.path("role").asText());
    return r.json.path("userId").asLong();
  }

  Client company(Client admin, String name) throws Exception {
    account(admin, name);
    var c = new Client();
    c.login(name, INITIAL);
    assertEquals(403, c.get("/customer/getAll").status);
    c.change(INITIAL);
    c.login(name, CHANGED);
    return c;
  }

  @Test
  @Order(1)
  void firmsAreIsolatedAndRevocationIsImmediate() throws Exception {
    var admin = admin();
    assertEquals(403, admin.get("/customer/getAll").status);
    admin.change(adminPassword);
    adminPassword = CHANGED;
    admin.login("test_admin", adminPassword);
    var a = company(admin, "company_a");
    var b = company(admin, "company_b");
    assertEquals(403, b.get("/admin/company-users").status);
    assertEquals(
        403,
        a.send("POST", "/customer/save", Map.of("firstName", "A", "lastName", "Test"), false)
            .status);
    var customer =
        a.write(
            "POST",
            "/customer/save",
            Map.of("firstName", "A", "lastName", "Test", "phoneNumber", "0000000000"));
    assertEquals(200, customer.status, customer.json.toString());
    long cid = customer.json.path("customerId").asLong();
    assertEquals(0, b.get("/customer/getAll").json.size());
    assertEquals(0, admin.get("/customer/getAll").json.size());
    for (var c : List.of(b, admin)) {
      assertEquals(404, c.get("/customer/getById/" + cid).status);
      assertEquals(
          404, c.write("PUT", "/customer/update/" + cid, Map.of("firstName", "stolen")).status);
      assertEquals(404, c.write("DELETE", "/customer/delete/" + cid, null).status);
      assertEquals(
          404,
          c.write("POST", "/job/save", Map.of("jobName", "Foreign", "customerId", cid)).status);
    }
    assertEquals(
        400,
        b.write(
                "POST",
                "/customer/save",
                Map.of("firstName", "B", "lastName", "Test", "companyUserId", 1))
            .status);
    assertEquals(400, b.write("POST", "/customer/save", Map.of()).status);
    var job = a.write("POST", "/job/save", Map.of("jobName", "Test Job", "customerId", cid));
    assertEquals(200, job.status, job.json.toString());
    long jid = job.json.path("jobId").asLong();
    String drawing =
        "{\"id\":\"frame\",\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":1000,\"profilSerisi\":\"WINAS_60\",\"profilTipi\":\"L_KASA\",\"profilRengi\":\"BEYAZ\",\"icerik\":{\"id\":\"fill\",\"tip\":\"DOLGU\",\"genislik\":1000,\"yukseklik\":1000,\"dolguTipi\":\"TEK_CAM\"}}";
    var measure =
        a.write(
            "POST",
            "/measure/save",
            Map.of("jobId", jid, "en", 1000, "boy", 1000, "quantity", 1, "drawingData", drawing));
    assertEquals(200, measure.status, measure.json.toString());
    long mid = measure.json.path("measureId").asLong();
    for (String path :
        List.of(
            "/job/getById/" + jid,
            "/job/getByCustomerId/" + cid,
            "/measure/getByJobId/" + jid,
            "/rest/pvc-measure/calculate/" + mid,
            "/rest/pvc-measure/calculate-job/" + jid,
            "/saved-quote/getByJobId/" + jid)) assertEquals(404, b.get(path).status, path);
    assertEquals(404, b.write("DELETE", "/measure/delete/" + mid, null).status);
    assertEquals(
        404,
        b.write(
                "POST",
                "/measure/save",
                Map.of(
                    "jobId", jid, "en", 1000, "boy", 1000, "quantity", 1, "drawingData", drawing))
            .status);
    assertEquals(
        400,
        a.write(
                "POST",
                "/measure/save",
                Map.of("jobId", jid, "en", -1, "boy", 1000, "quantity", -1, "drawingData", drawing))
            .status);
    assertEquals(
        400,
        a.write(
                "POST",
                "/measure/save",
                Map.of(
                    "jobId",
                    jid,
                    "en",
                    1000,
                    "boy",
                    1000,
                    "quantity",
                    1,
                    "drawingData",
                    "not JSON"))
            .status);
    assertEquals(
        "{\"WIN60_BEYAZ\":4.0,\"TEK_CAM\":1.0}",
        a.get("/rest/pvc-measure/calculate/" + mid).json.toString());
    var quote = a.get("/rest/pvc-measure/calculate-job/" + jid + "?kdvRate=10&marble=0.5");
    assertEquals(200, quote.status, quote.json.toString());
    assertEquals("Test Job", quote.json.path("jobName").asText());
    assertEquals(LocalDate.now().toString(), quote.json.path("quoteDate").asText());
    // 4 m of profile, 1 m² of glass, delivery and 0.5 m² of marble at 234 each.
    assertEquals(1521.0, quote.json.at("/pricing/subtotal").asDouble());
    assertEquals(1673.1, quote.json.at("/pricing/total").asDouble());
    assertEquals("MERMER", quote.json.at("/pricing/items/3/productName").asText());
    var item = Map.of("productName", "TEK_CAM", "quantity", 1.5, "unit", "m2", "unitPrice", 99.99);
    var changed =
        a.write(
            "POST", "/rest/pvc-measure/price-quote", Map.of("items", List.of(item), "kdvRate", 1));
    assertEquals(200, changed.status, changed.json.toString());
    assertEquals(149.99, changed.json.at("/items/0/totalPrice").asDouble());
    assertEquals(151.49, changed.json.path("total").asDouble());
    assertEquals(
        400,
        a.write(
                "POST",
                "/rest/pvc-measure/price-quote",
                Map.of("items", List.of(Map.of("productName", "UNKNOWN")), "kdvRate", 1))
            .status);
    assertEquals(
        400, a.get("/rest/pvc-measure/calculate-job/" + jid + "?marble=abc").status);
    // The interface sends changes at the same time; a request must not replace the CSRF cookie that
    // another one was prepared with.
    a.get("/auth/csrf");
    String csrfCookie = a.cookies.get("XSRF-TOKEN");
    assertNotNull(csrfCookie);
    assertEquals(200, a.get("/customer/getAll").status);
    assertEquals(csrfCookie, a.cookies.get("XSRF-TOKEN"));
    byte[] pdf;
    try (var document = new org.apache.pdfbox.pdmodel.PDDocument();
        var output = new java.io.ByteArrayOutputStream()) {
      document.addPage(new org.apache.pdfbox.pdmodel.PDPage());
      document.save(output);
      pdf = output.toByteArray();
    }
    assertEquals(
        415, a.upload(jid, "not a PDF".getBytes(StandardCharsets.UTF_8), "application/pdf").status);
    assertEquals(415, a.upload(jid, pdf, "application/octet-stream").status);
    assertEquals(404, b.upload(jid, pdf, "application/pdf").status);
    var saved = a.upload(jid, pdf, "application/pdf");
    assertEquals(200, saved.status, saved.json.toString());
    long quoteId = saved.json.path("savedQuoteId").asLong();
    assertEquals(404, b.get("/saved-quote/download/" + quoteId).status);
    assertEquals(404, b.write("DELETE", "/saved-quote/delete/" + quoteId, null).status);
    assertArrayEquals(pdf, a.get("/saved-quote/download/" + quoteId).bytes);
    assertEquals(413, a.upload(jid, new byte[25 * 1024 * 1024 + 1], "application/pdf").status);
    assertEquals(
        204,
        a.write("PUT", "/auth/password", Map.of("currentPassword", CHANGED, "newPassword", INITIAL))
            .status);
    assertEquals(401, a.get("/customer/getAll").status);
    a.login("company_a", INITIAL);
    assertEquals(200, a.write("PUT", "/priceList/update/TEK_CAM", Map.of("price", 99)).status);
    assertNotEquals(99, b.get("/priceList/getAll").json.findValues("price").get(0).asInt());
    assertEquals(400, b.write("PUT", "/priceList/update/TEK_CAM", Map.of("price", -1)).status);
    var company = a.write("POST", "/company-information/save", Map.of("companyName", "Company A"));
    assertEquals(200, company.status);
    long info = company.json.path("companyInformationId").asLong();
    assertEquals(0, b.get("/company-information/getAll").json.size());
    assertEquals(
        404,
        b.write("PUT", "/company-information/update/" + info, Map.of("companyName", "B")).status);
    var finance =
        a.write(
            "POST",
            "/finance-entry/save",
            Map.of(
                "entryType",
                "INCOME",
                "category",
                "Test",
                "amount",
                100,
                "entryDate",
                "2026-10-29",
                "jobId",
                jid));
    assertEquals(200, finance.status, finance.json.toString());
    long fid = finance.json.path("financeEntryId").asLong();
    assertEquals(0, b.get("/finance-entry/getAll").json.size());
    assertEquals(404, b.write("PUT", "/finance-entry/update/" + fid, Map.of("amount", 99)).status);
    var october = a.get("/finance-entry/report/year/2026").json.path("monthlySummaries").path(9);
    assertEquals(10, october.path("month").asInt());
    assertEquals(100, october.path("netTotal").asInt());
    assertEquals(0, b.get("/finance-entry/report/year/2026").json.path("netTotal").asInt());
    // Deleting a job or customer takes its drawings and quotes along, but not the money that was
    // entered for it.
    assertEquals(200, a.write("DELETE", "/job/delete/" + jid, null).status);
    assertEquals(404, a.get("/job/getById/" + jid).status);
    assertEquals(404, a.get("/saved-quote/download/" + quoteId).status);
    assertEquals(fid, a.get("/finance-entry/getAll").json.path(0).path("financeEntryId").asLong());
    assertTrue(a.get("/finance-entry/getAll").json.path(0).path("jobId").isNull());
    job = a.write("POST", "/job/save", Map.of("jobName", "Second Job", "customerId", cid));
    jid = job.json.path("jobId").asLong();
    assertEquals(200, a.upload(jid, pdf, "application/pdf").status);
    assertEquals(200, a.write("PUT", "/finance-entry/update/" + fid, Map.of("jobId", jid)).status);
    assertEquals(200, a.write("DELETE", "/customer/delete/" + cid, null).status);
    assertEquals(404, a.get("/customer/getById/" + cid).status);
    assertEquals(404, a.get("/job/getById/" + jid).status);
    assertTrue(a.get("/finance-entry/getAll").json.path(0).path("jobId").isNull());
    var old = a.copy();
    var withoutRefreshCookie = a.copy();
    withoutRefreshCookie.cookies.remove("pvc_refresh");
    assertEquals(204, withoutRefreshCookie.write("POST", "/logout", null).status);
    assertEquals(401, old.get("/customer/getAll").status);
    assertEquals(204, a.write("POST", "/logout", null).status);
    assertEquals(401, old.get("/customer/getAll").status);
    b.login("company_b", CHANGED);
    long bid = users.findByUsername("company_b").orElseThrow().getCompanyUserId();
    assertEquals(
        200,
        admin.write("PATCH", "/admin/company-users/" + bid + "/status", Map.of("enabled", false))
            .status);
    assertEquals(401, b.get("/customer/getAll").status);
    assertEquals(
        400,
        admin.write("PATCH", "/admin/company-users/1/status", Map.of("enabled", false)).status);
    assertEquals(
        410,
        new Client()
            .write("POST", "/register", Map.of("username", "outsider", "password", INITIAL))
            .status);
    var hostile =
        HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/auth/csrf"))
            .header("Origin", "https://attacker.invalid")
            .GET()
            .build();
    assertEquals(
        403,
        HttpClient.newHttpClient()
            .send(hostile, HttpResponse.BodyHandlers.discarding())
            .statusCode());
    var forged = new Client();
    forged.token = "invalid.jwt.signature";
    assertEquals(401, forged.get("/customer/getAll").status);
  }

  @Test
  @Order(2)
  void refreshRotationRejectsReplayAndSerializesConcurrentRequests() throws Exception {
    var admin = admin();
    var c = company(admin, "refresh_test");
    var old = c.copy();
    assertEquals(200, c.write("POST", "/refresh", null).status);
    assertEquals(401, old.write("POST", "/refresh", null).status);
    assertEquals(401, c.get("/customer/getAll").status);
    c.login("refresh_test", CHANGED);
    var first = c.copy();
    var second = c.copy();
    try (var pool = Executors.newFixedThreadPool(2)) {
      var one = pool.submit(() -> first.write("POST", "/refresh", null));
      var two = pool.submit(() -> second.write("POST", "/refresh", null));
      var statuses = List.of(one.get().status, two.get().status);
      assertTrue(statuses.contains(200));
      assertTrue(statuses.contains(401));
    }
    assertEquals(401, c.get("/customer/getAll").status);
    c.login("refresh_test", CHANGED);
    var session =
        sessions
            .findByUser_CompanyUserId(
                users.findByUsername("refresh_test").orElseThrow().getCompanyUserId())
            .stream()
            .max(Comparator.comparing(AuthSession::getCreatedAt))
            .orElseThrow();
    session.setExpiresAt(Instant.now().minusSeconds(1));
    sessions.saveAndFlush(session);
    assertEquals(401, c.get("/customer/getAll").status);
    assertEquals(401, c.write("POST", "/refresh", null).status);
  }

  @Test
  @Order(3)
  void concurrentLoginCannotSurvivePasswordChange() throws Exception {
    var admin = admin();
    var account = company(admin, "password_race");
    var oldAccess = account.copy();
    String replacement = "ReplacementCompanyTest123!";
    try (var pool = Executors.newFixedThreadPool(2)) {
      var start = new CountDownLatch(1);
      var login =
          pool.submit(
              () -> {
                start.await();
                return new Client()
                    .write(
                        "POST",
                        "/authenticate",
                        Map.of("username", "password_race", "password", CHANGED));
              });
      var change =
          pool.submit(
              () -> {
                start.await();
                return account.write(
                    "PUT",
                    "/auth/password",
                    Map.of("currentPassword", CHANGED, "newPassword", replacement));
              });
      start.countDown();
      assertEquals(204, change.get().status);
      var attempted = login.get();
      assertTrue(attempted.status == 200 || attempted.status == 401);
      if (attempted.status == 200) {
        var stale = new Client();
        stale.token = attempted.json.path("accessToken").asText();
        assertEquals(401, stale.get("/customer/getAll").status);
      }
    }
    assertEquals(401, oldAccess.get("/customer/getAll").status);
    var current = new Client();
    current.login("password_race", replacement);
    assertEquals(200, current.get("/customer/getAll").status);
  }

  @Test
  @Order(4)
  void duplicateAccountCreationIsAtomicAndLoginIsRateLimited() throws Exception {
    var admin = admin();
    try (var pool = Executors.newFixedThreadPool(2)) {
      var one =
          pool.submit(
              () ->
                  admin
                      .copy()
                      .write(
                          "POST",
                          "/admin/company-users",
                          Map.of("username", "duplicate_test", "password", INITIAL)));
      var two =
          pool.submit(
              () ->
                  admin
                      .copy()
                      .write(
                          "POST",
                          "/admin/company-users",
                          Map.of("username", "duplicate_test", "password", INITIAL)));
      var statuses = List.of(one.get().status, two.get().status);
      assertTrue(statuses.contains(201));
      assertTrue(statuses.contains(409));
    }
    for (int i = 0; i < 5; i++)
      assertEquals(
          401,
          new Client()
              .write(
                  "POST",
                  "/authenticate",
                  Map.of("username", "missing_user", "password", "invalid"))
              .status);
    var limited =
        new Client()
            .write(
                "POST", "/authenticate", Map.of("username", "missing_user", "password", "invalid"));
    assertEquals(429, limited.status);
    assertTrue(limited.headers.firstValue("retry-after").isPresent());
  }

  @Test
  @Order(5)
  void onlyTheHealthStatusIsPublic() throws Exception {
    var health = new Client().get("/actuator/health");
    assertEquals(200, health.status);
    assertEquals("UP", health.json.path("status").asText());
    assertFalse(health.json.has("components"));
    assertEquals(401, new Client().get("/actuator").status);
    assertEquals(401, new Client().get("/actuator/env").status);
  }
}
