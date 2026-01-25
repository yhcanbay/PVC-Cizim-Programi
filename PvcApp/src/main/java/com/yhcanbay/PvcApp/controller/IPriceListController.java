package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoPriceList;

public interface IPriceListController {

    @PostMapping("/save")
    DtoPriceList savePriceList(@RequestBody DtoPriceList dto);

    @DeleteMapping("/delete/{value}")
    void deletePriceList(@PathVariable(name = "value") String value);

    @PutMapping("/update/{value}")
    DtoPriceList updatePriceList(@PathVariable(name = "value") String value, @RequestBody DtoPriceList dto);

    @GetMapping("/getAll")
    List<DtoPriceList> getAllPriceLists();
}
