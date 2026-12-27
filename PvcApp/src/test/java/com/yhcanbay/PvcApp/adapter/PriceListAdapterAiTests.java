package com.yhcanbay.PvcApp.adapter;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.PriceList;
import org.junit.jupiter.api.Test;

class PriceListAdapterAiTests {

    @Test
    void testGetInstance() {
        PriceListAdapter instance1 = PriceListAdapter.getInstance();
        PriceListAdapter instance2 = PriceListAdapter.getInstance();
        assertNotNull(instance1);
        assertSame(instance1, instance2);
    }

    @Test
    void testToDto_NullEntity() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        DtoPriceList dto = adapter.toDto(null);
        assertNull(dto);
    }

    @Test
    void testToDto_ValidEntity() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        CompanyUser user = new CompanyUser();
        user.setCompanyUserId(10L);

        PriceList entity = new PriceList();
        entity.setValue("TEST_VALUE");
        entity.setPrice(BigDecimal.valueOf(150.75));
        entity.setUnit("PCS");
        entity.setCompanyUser(user);

        DtoPriceList dto = adapter.toDto(entity);
        assertNotNull(dto);
        assertEquals("TEST_VALUE", dto.getValue());
        assertEquals(BigDecimal.valueOf(150.75), dto.getPrice());
        assertEquals("PCS", dto.getUnit());
        assertEquals(10L, dto.getCompanyUserId());
    }

    @Test
    void testToDto_NullCompanyUser() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        entity.setValue("TEST");
        entity.setPrice(BigDecimal.TEN);
        entity.setUnit("M");
        entity.setCompanyUser(null);

        DtoPriceList dto = adapter.toDto(entity);
        assertNotNull(dto);
        assertNull(dto.getCompanyUserId());
    }

    @Test
    void testCreateEntity_NullDto() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = adapter.createEntity(null);
        assertNull(entity);
    }

    @Test
    void testCreateEntity_ValidDto() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        DtoPriceList dto = DtoPriceList.builder()
                .value("VAL")
                .price(BigDecimal.valueOf(99.99))
                .unit("KG")
                .companyUserId(5L)
                .build();

        PriceList entity = adapter.createEntity(dto);
        assertNotNull(entity);
        assertEquals("VAL", entity.getValue());
        assertEquals(BigDecimal.valueOf(99.99), entity.getPrice());
        assertEquals("KG", entity.getUnit());
        assertNotNull(entity.getCompanyUser());
        assertEquals(5L, entity.getCompanyUser().getCompanyUserId());
    }

    @Test
    void testCreateEntity_NullCompanyUserId() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        DtoPriceList dto = DtoPriceList.builder()
                .value("VAL")
                .price(BigDecimal.valueOf(10))
                .unit("M")
                .companyUserId(null)
                .build();

        PriceList entity = adapter.createEntity(dto);
        assertNotNull(entity);
        assertNull(entity.getCompanyUser());
    }

    @Test
    void testUpdateEntity_NullArguments() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        DtoPriceList dto = new DtoPriceList();

        assertDoesNotThrow(() -> adapter.updateEntity(null, entity));
        assertDoesNotThrow(() -> adapter.updateEntity(dto, null));
    }

    @Test
    void testUpdateEntity_ValidDto() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        entity.setValue("OLD_VAL");
        entity.setPrice(BigDecimal.ONE);
        entity.setUnit("OLD");

        DtoPriceList dto = DtoPriceList.builder()
                .value("NEW_VAL")
                .price(BigDecimal.valueOf(250))
                .unit("NEW")
                .companyUserId(7L)
                .build();

        adapter.updateEntity(dto, entity);
        assertEquals("NEW_VAL", entity.getValue());
        assertEquals(BigDecimal.valueOf(250), entity.getPrice());
        assertEquals("NEW", entity.getUnit());
        assertNotNull(entity.getCompanyUser());
        assertEquals(7L, entity.getCompanyUser().getCompanyUserId());
    }

    @Test
    void testUpdateEntity_PartialUpdate() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        entity.setValue("OLD_VAL");
        entity.setPrice(BigDecimal.ONE);
        entity.setUnit("OLD");

        DtoPriceList dto = new DtoPriceList();
        dto.setValue("PARTIAL");

        adapter.updateEntity(dto, entity);
        assertEquals("PARTIAL", entity.getValue());
        assertEquals(BigDecimal.ONE, entity.getPrice());
        assertEquals("OLD", entity.getUnit());
        assertNull(entity.getCompanyUser());
    }
}