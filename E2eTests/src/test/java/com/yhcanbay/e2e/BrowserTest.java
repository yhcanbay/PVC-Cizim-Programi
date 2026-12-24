package com.yhcanbay.e2e;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.AfterTestExecutionCallback;
import org.junit.jupiter.api.extension.RegisterExtension;
import org.openqa.selenium.By;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

/** Opens a new Chrome for every test and holds the steps that several tests share. */
abstract class BrowserTest {
  static final String BASE_URL =
      System.getenv().getOrDefault("E2E_BASE_URL", "http://localhost:5183");

  ChromeDriver driver;
  WebDriverWait wait;

  /** Runs before the browser is closed, so the picture shows the page the test failed on. */
  @RegisterExtension
  AfterTestExecutionCallback screenshotOnFailure =
      test -> {
        if (test.getExecutionException().isEmpty()) return;
        String name = getClass().getSimpleName() + "-" + test.getRequiredTestMethod().getName();
        Path folder = Files.createDirectories(Path.of("target", "screenshots"));
        Files.write(folder.resolve(name + ".png"), driver.getScreenshotAs(OutputType.BYTES));
      };

  @BeforeEach
  void openBrowser() {
    ChromeOptions options = new ChromeOptions();
    options.addArguments("--window-size=1400,1000");
    // E2E_HEADLESS=false shows the browser while the test runs.
    if (!"false".equals(System.getenv("E2E_HEADLESS"))) options.addArguments("--headless=new");
    driver = new ChromeDriver(options);
    wait = new WebDriverWait(driver, Duration.ofSeconds(10));
  }

  @AfterEach
  void closeBrowser() {
    if (driver != null) driver.quit();
  }

  void login(String username, String password) {
    driver.get(BASE_URL + "/login");
    waitFor(heading("Giriş Yap"));
    fill(By.id("login-username"), username);
    fill(By.id("login-password"), password);
    click(button("Giriş"));
  }

  void addCustomer(String firstName, String lastName, String phone) {
    click(button("+ Yeni Müşteri"));
    fill(field("Ad"), firstName);
    fill(field("Soyad"), lastName);
    fill(field("Telefon"), phone);
    click(button("Kaydet"));
    waitFor(heading(firstName + " " + lastName));
  }

  /** A heading, found by the text on the screen. */
  static By heading(String text) {
    return By.xpath("//*[self::h1 or self::h2 or self::h3][normalize-space()='" + text + "']");
  }

  /** A button, found by its whole text on the screen. */
  static By button(String text) {
    return By.xpath("//button[normalize-space()='" + text + "']");
  }

  /** The input of a form, found by its label. */
  static By field(String label) {
    return By.xpath(
        "//label[span[normalize-space()='" + label + "']]/*[self::input or self::textarea]");
  }

  WebElement waitFor(By element) {
    return wait.until(ExpectedConditions.visibilityOfElementLocated(element));
  }

  void waitForText(By element, String text) {
    wait.until(ExpectedConditions.textToBe(element, text));
  }

  void click(By element) {
    wait.until(ExpectedConditions.elementToBeClickable(element)).click();
  }

  void fill(By element, String text) {
    waitFor(element).sendKeys(text);
  }
}
