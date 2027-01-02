package com.yhcanbay.PvcApp.adapter;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.entity.PriceList;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class PriceListAdapterAiTests {

    @Test
    void testToDtoNullEntity() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        assertNull(adapter.toDto(null));
    }

    @Test
    void testCreateEntityNullDto() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        assertNull(adapter.createEntity(null));
    }

    @Test
    void testCreateEntityValid() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        DtoPriceList dto = DtoPriceList.builder()
                .value("TestValue")
                .price(BigDecimal.TEN)
                .unit("Adet")
                .companyUserId(5L)
                .build();
        PriceList entity = adapter.createEntity(dto);
        assertNotNull(entity);
        assertEquals("TestValue", entity.getValue());
        assertEquals(BigDecimal.TEN, entity.getPrice());
        assertEquals("Adet", entity.getUnit());
        assertNotNull(entity.getCompanyUser());
        assertEquals(5L, entity.getCompanyUser().getCompanyUserId());
    }

    @Test
    void testUpdateEntityNulls() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        adapter.updateEntity(null, entity);
        adapter.updateEntity(new DtoPriceList(), null);
        assertNull(entity.getValue());
    }

    @Test
    void testUpdateEntityValid() {
        PriceListAdapter adapter = PriceListAdapter.getInstance();
        PriceList entity = new PriceList();
        DtoPriceList dto = DtoPriceList.builder()
                .value("NewValue")
                .price(BigDecimal.ONE)
                .unit("M2")
                .companyUserId(10L)
                .build();
        adapter.updateEntity(dto, entity);
        assertEquals("NewValue", entity.getValue());
        assertEquals(BigDecimal.ONE, entity.getPrice());
        assertEquals("M2", entity.getUnit());
        assertNotNull(entity.getCompanyUser());
        assertEquals(10L, entity.getCompanyUser().getCompanyUserId());
    }
}