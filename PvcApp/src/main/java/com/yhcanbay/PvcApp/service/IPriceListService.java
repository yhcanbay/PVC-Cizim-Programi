package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoPriceList;

public interface IPriceListService {
    DtoPriceList savePriceList(DtoPriceList dto);

    void deletePriceList(String value);

    DtoPriceList updatePriceList(String value, DtoPriceList dto);

    List<DtoPriceList> getAllPriceLists();
}
