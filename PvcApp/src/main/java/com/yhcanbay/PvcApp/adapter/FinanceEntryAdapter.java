package com.yhcanbay.PvcApp.adapter;

import java.util.Optional;

import com.yhcanbay.PvcApp.basic.IBasicAdapter;
import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.entity.FinanceEntry;

public class FinanceEntryAdapter implements IBasicAdapter<FinanceEntry, DtoFinanceEntry> {

    private static volatile FinanceEntryAdapter instance;

    public static FinanceEntryAdapter getInstance() {
        if (instance == null) {
            synchronized (FinanceEntryAdapter.class) {
                if (instance == null) {
                    instance = new FinanceEntryAdapter();
                }
            }
        }
        return instance;
    }

    private FinanceEntryAdapter() {
    }

    @Override
    public DtoFinanceEntry toDto(FinanceEntry entity) {
        if (entity == null) {
            return null;
        }
        return DtoFinanceEntry.builder()
                .financeEntryId(entity.getFinanceEntryId())
                .entryType(entity.getEntryType())
                .category(entity.getCategory())
                .amount(entity.getAmount())
                .entryDate(entity.getEntryDate())
                .description(entity.getDescription())
                .jobId(entity.getJob() != null ? entity.getJob().getJobId() : null)
                .jobName(entity.getJob() != null ? entity.getJob().getJobName() : null)
                .companyUserId(entity.getCompanyUser() != null ? entity.getCompanyUser().getCompanyUserId() : null)
                .build();
    }

    @Override
    public FinanceEntry createEntity(DtoFinanceEntry dto) {
        if (dto == null) {
            return null;
        }
        return FinanceEntry.builder()
                .entryType(dto.getEntryType())
                .category(dto.getCategory())
                .amount(dto.getAmount())
                .entryDate(dto.getEntryDate())
                .description(dto.getDescription())
                .build();
    }

    @Override
    public void updateEntity(DtoFinanceEntry dto, FinanceEntry entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getEntryType()).ifPresent(entity::setEntryType);
        Optional.ofNullable(dto.getCategory()).ifPresent(entity::setCategory);
        Optional.ofNullable(dto.getAmount()).ifPresent(entity::setAmount);
        Optional.ofNullable(dto.getEntryDate()).ifPresent(entity::setEntryDate);
        Optional.ofNullable(dto.getDescription()).ifPresent(entity::setDescription);
    }
}
