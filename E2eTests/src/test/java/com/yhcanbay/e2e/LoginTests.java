package com.yhcanbay.e2e;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;

class LoginTests extends BrowserTest {

  @Test
  void newAccountChangesItsPasswordAndLogsIn() throws Exception {
    String username = TestAccounts.create();

    login(username, TestAccounts.FIRST_PASSWORD);
    waitFor(heading("Parolanızı değiştirin"));
    fill(By.id("current-password"), TestAccounts.FIRST_PASSWORD);
    fill(By.id("new-password"), TestAccounts.NEW_PASSWORD);
    fill(By.id("confirm-password"), TestAccounts.NEW_PASSWORD);
    click(button("Parolayı değiştir"));

    // The application asks for a new login once the password has been changed.
    waitFor(heading("Giriş Yap"));
    login(username, TestAccounts.NEW_PASSWORD);
    waitFor(heading("Müşteriler ve İşler"));
    waitFor(button("+ Yeni Müşteri"));
  }

  @Test
  void wrongPasswordIsRefused() throws Exception {
    String username = TestAccounts.createReady();

    login(username, "WrongPassword123!");

    String message = waitFor(By.cssSelector("[role='alert']")).getText();
    assertEquals("Giriş başarısız. Lütfen bilgilerinizi kontrol edin.", message);

    // The pages inside stay closed as well.
    driver.get(BASE_URL + "/");
    waitFor(heading("Giriş Yap"));
    assertTrue(driver.getCurrentUrl().endsWith("/login"));
  }
}
