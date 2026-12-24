package com.yhcanbay.e2e;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;

class QuoteTests extends BrowserTest {
  private static final By SUBTOTAL = By.cssSelector(".quote-summary > div:nth-child(1) strong");
  private static final By KDV = By.cssSelector(".quote-summary > div:nth-child(2) strong");
  private static final By TOTAL = By.cssSelector("[aria-label='Genel toplam']");

  /**
   * Two white Win70 windows of 1200 x 1000 mm with double glazing. The amounts are worked out by
   * hand from the start prices of a new company and the rules in Belgeler/05.
   */
  @Test
  void quoteShowsTheRightTotals() throws Exception {
    login(TestAccounts.createReady(), TestAccounts.NEW_PASSWORD);

    addCustomer("Mehmet", "Demir", "0500 000 00 01");
    click(heading("Mehmet Demir"));
    addJob("Mutfak Penceresi", "Atatürk Caddesi No: 1");
    click(heading("Mutfak Penceresi"));
    drawWindow("1200", "1000", "Isıcam");

    waitForText(By.cssSelector(".measure-size strong"), "1200 x 1000 mm");
    click(By.xpath("//div[@class='measure-quantity']/button[text()='+']"));
    waitForText(By.cssSelector(".measure-quantity strong"), "2 Adet");

    click(button("💰 Fiyat Hazırla"));
    click(button("Devam Et"));
    waitFor(heading("MÜŞTERİ TEKLİF FORMU"));

    // Profile: 2 windows x 4.4 m. Glass: 2 x 1.2 m². One assembly kit per 10 m of profile.
    List<String> rows = List.of(
        "WİN70 PROFİLİ (BEYAZ) 8,80 mtül 244,00₺ 2.147,20 ₺",
        "ISI CAM 2,40 m² 234,00₺ 561,60 ₺",
        "MONTAJ MALZEMESİ 1,00 takım 234,00₺ 234,00 ₺",
        "NAKLİYE 1,00 adet 234,00₺ 234,00 ₺");
    assertEquals(rows, texts(By.cssSelector(".quote-table tbody tr")));

    // KDV starts at 20 %.
    waitForText(SUBTOTAL, "3.176,80 ₺");
    waitForText(KDV, "635,36 ₺");
    waitForText(TOTAL, "3.812,16");

    new Select(waitFor(By.cssSelector(".quote-kdv select"))).selectByVisibleText("%10");
    waitForText(KDV, "317,68 ₺");
    waitForText(TOTAL, "3.494,48");
    waitForText(SUBTOTAL, "3.176,80 ₺");

    // The saved quote keeps the total that was on the screen.
    click(button("💾 Bu Teklifi Kaydet"));
    waitFor(By.xpath("//*[@role='status'][contains(., 'Teklif başarıyla kaydedildi.')]"));
    click(button("Kaydedilmiş Teklifler"));
    waitForText(By.cssSelector(".saved-quote-total"), "3.494,48 ₺");
  }

  private void addJob(String name, String address) {
    click(button("+ Yeni İş Oluştur"));
    fill(field("İş Adı"), name);
    fill(field("Adres"), address);
    click(button("Oluştur"));
  }

  private void drawWindow(String width, String height, String glass) {
    click(button("✏️ Yeni Çizim / Ölçü Ekle"));
    fill(field("Genişlik (mm):"), width);
    fill(field("Yükseklik (mm):"), height);
    click(button("Başlat"));

    // The drawing is painted on canvases without HTML elements inside; its middle is the glass.
    click(button(glass));
    click(By.cssSelector(".drawing-paper .konvajs-content"));
    // Undo becomes available only when the glass has really been changed.
    waitFor(By.xpath("//button[normalize-space()='← Geri Al'][not(@disabled)]"));
    click(button("Kaydet"));
  }

  private List<String> texts(By elements) {
    return driver.findElements(elements).stream().map(WebElement::getText).toList();
  }
}
