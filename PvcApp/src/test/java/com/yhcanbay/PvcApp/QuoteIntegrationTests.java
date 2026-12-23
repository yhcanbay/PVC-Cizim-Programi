package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.repository.*;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.seeder.PriceListSeeder;
import com.yhcanbay.PvcApp.service.*;
import com.yhcanbay.PvcApp.starter.PvcAppApplication;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import javax.sql.DataSource;
import org.apache.pdfbox.pdmodel.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.*;
import org.springframework.transaction.annotation.Transactional;

/** Every test runs in a transaction that is rolled back, so other suites can share the database. */
@EnabledIfEnvironmentVariable(named = "TEST_DB_URL", matches = ".*")
@SpringBootTest(
    classes = PvcAppApplication.class,
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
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
@Transactional
class QuoteIntegrationTests {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry p) {
    SecurityIntegrationTests.database(p);
  }

  @Autowired CompanyUserRepository users;
  @Autowired CustomerRepository customers;
  @Autowired JobRepository jobs;
  @Autowired PriceListRepository prices;
  @Autowired PriceListSeeder seeder;
  @Autowired IMeasureService measures;
  @Autowired IPvcMeasureService calculations;
  @Autowired ISavedQuoteService quotes;
  @Autowired JdbcTemplate jdbc;
  @Autowired DataSource dataSource;
  CompanyUser firm;
  Long jobId;

  @BeforeEach
  void firmWithOneJob() {
    firm = new CompanyUser();
    firm.setUsername("quote_" + UUID.randomUUID().toString().substring(0, 8));
    firm.setPassword("unused");
    firm = users.saveAndFlush(firm);
    seeder.seed(firm);
    prices.flush();
    var principal =
        new CurrentUser.Principal(
            firm.getCompanyUserId(), firm.getUsername(), UUID.randomUUID());
    SecurityContextHolder.getContext()
        .setAuthentication(new UsernamePasswordAuthenticationToken(principal, null, List.of()));
    var customer =
        customers.save(
            Customer.builder().companyUser(firm).firstName("Test").lastName("Customer").build());
    jobId = jobs.saveAndFlush(Job.builder().customer(customer).jobName("Job").build()).getJobId();
  }

  @AfterEach
  void signOut() {
    SecurityContextHolder.clearContext();
  }

  void measure(int quantity, String drawing) {
    measures.saveMeasure(
        DtoPvcMeasure.builder()
            .jobId(jobId)
            .en(1000)
            .boy(2000)
            .quantity(quantity)
            .drawingData(drawing)
            .build());
  }

  Map<String, Float> quoteQuantities() {
    return calculations.calculateJobQuote(jobId).getItems().stream()
        .collect(Collectors.toMap(DtoQuoteItem::getProductName, DtoQuoteItem::getQuantity));
  }

  Map<String, Float> doorPrices() {
    return jdbc
        .queryForList(
            "select value, price from price_list"
                + " where company_user_id = ? and value like 'KAPI_PROFILI%'",
            firm.getCompanyUserId())
        .stream()
        .collect(
            Collectors.toMap(
                row -> (String) row.get("value"), row -> ((Number) row.get("price")).floatValue()));
  }

  @Test
  void quoteCountsDoubleOpeningAccessoriesPerUnit() {
    measure(
        4, DrawingCalculationTests.drawing("BEYAZ", DrawingCalculationTests.window("SAGA_CIFT")));
    assertEquals(4f, quoteQuantities().get("CIFT_ACILIM_AKSESUARI"));
  }

  @Test
  void quoteSeparatesDoorProfilesByColourAndEveryColourHasAPrice() {
    measure(
        2, DrawingCalculationTests.drawing("ANTRASIT", DrawingCalculationTests.door("WC_SAGA")));
    measure(
        1, DrawingCalculationTests.drawing("BEYAZ", DrawingCalculationTests.door("KILITLI_SOLA")));
    var quantities = quoteQuantities();
    assertEquals(12f, quantities.get("KAPI_PROFILI_ANTRASIT"));
    assertEquals(6f, quantities.get("KAPI_PROFILI_BEYAZ"));
    assertFalse(quantities.containsKey("KAPI_PROFILI_KAHVERENGI"));
    // 18 m of frame and 18 m of door profile; one assembly kit per 10 m.
    assertEquals(4f, quantities.get("MONTAJ_MALZEMESI"));
    assertEquals(
        Set.of("KAPI_PROFILI_BEYAZ", "KAPI_PROFILI_KAHVERENGI", "KAPI_PROFILI_ANTRASIT"),
        doorPrices().keySet());
  }

  @Test
  void migrationKeepsTheExistingDoorPriceForEveryColour() throws Exception {
    jdbc.update(
        "delete from price_list where company_user_id = ? and value like 'KAPI_PROFILI%'",
        firm.getCompanyUserId());
    jdbc.update(
        "insert into price_list(value, price, unit, company_user_id)"
            + " values ('KAPI_PROFILI', 321.5, 'mtul', ?)",
        firm.getCompanyUserId());
    var connection =
        org.springframework.jdbc.datasource.DataSourceUtils.getConnection(dataSource);
    ScriptUtils.executeSqlScript(
        connection, new ClassPathResource("db/migration/V5__Door_profile_colours.sql"));
    assertEquals(
        Map.of(
            "KAPI_PROFILI_BEYAZ", 321.5f,
            "KAPI_PROFILI_KAHVERENGI", 321.5f,
            "KAPI_PROFILI_ANTRASIT", 321.5f),
        doorPrices());
  }

  DtoSavedQuote save(String subtotal, String tax, String total) throws Exception {
    byte[] pdf;
    try (var document = new PDDocument();
        var output = new ByteArrayOutputStream()) {
      document.addPage(new PDPage());
      document.save(output);
      pdf = output.toByteArray();
    }
    return quotes.save(
        new MockMultipartFile("file", "teklif.pdf", "application/pdf", pdf),
        jobId,
        null,
        "Teklif",
        new BigDecimal(subtotal),
        new BigDecimal(tax),
        new BigDecimal(total),
        false,
        BigDecimal.ONE,
        false,
        null);
  }

  @ParameterizedTest
  @CsvSource({
    "1000,0,1000",
    "1000,10,1010",
    "1000,100,1100",
    "1000,200,1200",
    "8333.33,1666.67,10000"
  })
  void everySelectableVatRateCanBeSaved(String subtotal, String tax, String total)
      throws Exception {
    assertEquals(0, new BigDecimal(tax).compareTo(save(subtotal, tax, total).getKdvAmount()));
  }

  @ParameterizedTest
  @CsvSource({"1000,180,1180", "1000,200,1100", "1000,-10,990"})
  void otherTaxAmountsAreRejected(String subtotal, String tax, String total) {
    assertThrows(ApiException.class, () -> save(subtotal, tax, total));
  }
}
