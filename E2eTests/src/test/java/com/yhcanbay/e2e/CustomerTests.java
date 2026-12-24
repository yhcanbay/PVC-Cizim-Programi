package com.yhcanbay.e2e;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;

class CustomerTests extends BrowserTest {

  @Test
  void addedCustomerStaysInTheList() throws Exception {
    login(TestAccounts.createReady(), TestAccounts.NEW_PASSWORD);

    addCustomer("Ayşe", "Yılmaz", "0500 000 00 00");

    // After a reload the list comes from the server again.
    driver.navigate().refresh();
    waitFor(heading("Ayşe Yılmaz"));
    assertEquals(1, driver.findElements(By.cssSelector(".list-card")).size());
    waitForText(By.cssSelector(".list-card p"), "📞 0500 000 00 00");
  }
}
