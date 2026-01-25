package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IPriceListController;
import com.yhcanbay.PvcApp.dto.DtoPriceList;
import com.yhcanbay.PvcApp.service.IPriceListService;

@RestController
@RequestMapping(path = "/priceList")
public class PriceListControllerImpl implements IPriceListController {

    @Autowired
    private IPriceListService priceListService;

    @Override
    public DtoPriceList savePriceList(DtoPriceList dto) {
        return priceListService.savePriceList(dto);
    }

    @Override
    public void deletePriceList(String value) {
        priceListService.deletePriceList(value);
    }

    @Override
    public DtoPriceList updatePriceList(String value, DtoPriceList dto) {
        return priceListService.updatePriceList(value, dto);
    }

    @Override
    public List<DtoPriceList> getAllPriceLists() {
        return priceListService.getAllPriceLists();
    }
}
