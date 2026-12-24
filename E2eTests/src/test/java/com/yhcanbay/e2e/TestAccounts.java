package com.yhcanbay.e2e;

import java.io.IOException;
import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.util.Map;
import java.util.UUID;
import org.openqa.selenium.json.Json;

/**
 * Creates company accounts through the admin API, because the application has no screen for it.
 * Each test gets its own account and therefore starts without customers.
 */
class TestAccounts {
  static final String FIRST_PASSWORD = "FirstCompanyTest123!";
  static final String NEW_PASSWORD = "ChangedCompanyTest123!";

  // The administrator of the disposable pvc-test environment, see Jenkinsfile.
  private static final String ADMIN_USERNAME =
      System.getenv().getOrDefault("E2E_ADMIN_USERNAME", "test_admin");
  private static final String ADMIN_PASSWORD =
      System.getenv().getOrDefault("E2E_ADMIN_PASSWORD", "InitialAdminTest123!");
  private static final String ADMIN_NEW_PASSWORD = "ChangedAdminTest123!";

  private static final String API = BrowserTest.BASE_URL + "/api";
  private static final Json JSON = new Json();
  private static String adminToken;

  /** An account that must change FIRST_PASSWORD at its first login. Returns the username. */
  static String create() throws Exception {
    if (adminToken == null) adminToken = loginAsAdmin();
    String username = "e2e_" + UUID.randomUUID().toString().substring(0, 8);
    Map<String, String> account = Map.of("username", username, "password", FIRST_PASSWORD);
    expect(201, send(newClient(), "POST", "/admin/company-users", adminToken, account));
    return username;
  }

  /** An account that has already changed its password to NEW_PASSWORD. Returns the username. */
  static String createReady() throws Exception {
    String username = create();
    HttpResponse<String> login = expect(200, login(username, FIRST_PASSWORD));
    changePassword(token(login), FIRST_PASSWORD, NEW_PASSWORD);
    return username;
  }

  private static String loginAsAdmin() throws Exception {
    HttpResponse<String> login = login(ADMIN_USERNAME, ADMIN_PASSWORD);
    if (login.statusCode() == 200) {
      // A new environment: its administrator must choose a new password first.
      changePassword(token(login), ADMIN_PASSWORD, ADMIN_NEW_PASSWORD);
    }
    return token(expect(200, login(ADMIN_USERNAME, ADMIN_NEW_PASSWORD)));
  }

  private static HttpResponse<String> login(String username, String password) throws Exception {
    Map<String, String> credentials = Map.of("username", username, "password", password);
    return send(newClient(), "POST", "/authenticate", null, credentials);
  }

  private static void changePassword(String token, String current, String changed)
      throws Exception {
    Map<String, String> passwords = Map.of("currentPassword", current, "newPassword", changed);
    expect(204, send(newClient(), "PUT", "/auth/password", token, passwords));
  }

  private static HttpClient newClient() {
    return HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
  }

  /** Sends JSON the way the frontend does: with a CSRF token and the address of the application. */
  private static HttpResponse<String> send(
      HttpClient client, String method, String path, String token, Map<String, String> body)
      throws IOException, InterruptedException {
    HttpRequest csrfRequest = HttpRequest.newBuilder(URI.create(API + "/auth/csrf")).build();
    String csrf = read(client.send(csrfRequest, BodyHandlers.ofString()), "token");

    HttpRequest.Builder request =
        HttpRequest.newBuilder(URI.create(API + path))
            .method(method, BodyPublishers.ofString(JSON.toJson(body)))
            .header("Content-Type", "application/json")
            .header("Origin", BrowserTest.BASE_URL)
            .header("X-XSRF-TOKEN", csrf);
    if (token != null) request.header("Authorization", "Bearer " + token);
    return client.send(request.build(), BodyHandlers.ofString());
  }

  private static String token(HttpResponse<String> login) {
    return read(login, "accessToken");
  }

  private static String read(HttpResponse<String> response, String field) {
    Map<String, Object> json = JSON.toType(response.body(), Json.MAP_TYPE);
    return (String) json.get(field);
  }

  private static HttpResponse<String> expect(int status, HttpResponse<String> response) {
    if (response.statusCode() != status) {
      throw new IllegalStateException(
          response.request().uri() + " returned " + response.statusCode() + ", expected " + status);
    }
    return response;
  }
}
