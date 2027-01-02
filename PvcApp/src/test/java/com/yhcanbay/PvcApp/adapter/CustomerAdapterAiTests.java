package com.yhcanbay.PvcApp.adapter;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoCustomer;
import com.yhcanbay.PvcApp.entity.Customer;
import org.junit.jupiter.api.Test;

class CustomerAdapterAiTests {

    @Test
    void toDtoReturnsNullWhenEntityIsNull() {
        CustomerAdapter adapter = CustomerAdapter.getInstance();
        DtoCustomer result = adapter.toDto(null);
        assertNull(result);
    }

    @Test
    void createEntityReturnsNullWhenDtoIsNull() {
        CustomerAdapter adapter = CustomerAdapter.getInstance();
        Customer result = adapter.createEntity(null);
        assertNull(result);
    }

    @Test
    void updateEntityReturnsEarlyWhenDtoIsNull() {
        CustomerAdapter adapter = CustomerAdapter.getInstance();
        Customer entity = new Customer();
        entity.setFirstName("Old");
        adapter.updateEntity(null, entity);
        assertEquals("Old", entity.getFirstName());
    }

    @Test
    void updateEntityReturnsEarlyWhenEntityIsNull() {
        CustomerAdapter adapter = CustomerAdapter.getInstance();
        DtoCustomer dto = DtoCustomer.builder().firstName("New").build();
        adapter.updateEntity(dto, null);
        assertNotNull(dto);
    }

    @Test
    void updateEntityUpdatesFieldsWhenPresent() {
        CustomerAdapter adapter = CustomerAdapter.getInstance();
        Customer entity = new Customer();
        entity.setFirstName("OldFirst");
        entity.setLastName("OldLast");
        entity.setPhoneNumber("111");

        DtoCustomer dto = DtoCustomer.builder()
                .firstName("NewFirst")
                .lastName(null)
                .phoneNumber("222")
                .build();

        adapter.updateEntity(dto, entity);

        assertEquals("NewFirst", entity.getFirstName());
        assertEquals("OldLast", entity.getLastName());
        assertEquals("222", entity.getPhoneNumber());
    }
}
