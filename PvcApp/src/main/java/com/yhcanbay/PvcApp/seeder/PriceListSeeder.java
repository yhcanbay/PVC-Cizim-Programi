package com.yhcanbay.PvcApp.seeder;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.repository.PriceListRepository;

@Component
@Order(2)
public class PriceListSeeder implements CommandLineRunner {

    @Autowired
    private PriceListRepository priceListRepository;

    @Autowired
    private CompanyUserRepository companyUserRepository;

    @Override
    public void run(String... args) {
        if (priceListRepository.count() > 0) {
            return;
        }

        Optional<CompanyUser> optional = companyUserRepository.findAll().stream().findFirst();
        if (optional.isEmpty()) {
            return;
        }

        CompanyUser user = optional.get();
        List<PriceList> defaultPriceLists = List.of(
                new PriceList("KILITLI_KAPI_KILIDI", 234, "adet", user),
                new PriceList("WC_KILIDI", 234, "adet", user),
                new PriceList("IC_KAPI_KILIDI", 234, "adet", user),
                new PriceList("VASISTAS_AKSESUARI", 234, "adet", user),
                new PriceList("TEK_CAM", 234, "m2", user),
                new PriceList("CIFT_CAM", 234, "m2", user),
                new PriceList("TEK_ACILIM_ISPANYOLET", 234, "adet", user),
                new PriceList("ISI_CAM", 234, "m2", user),
                new PriceList("LAMBIRI", 234, "m2", user),
                new PriceList("SINERJI", 234, "m2", user),
                new PriceList("SIVA_TAMIRI", 234, "m2", user),
                new PriceList("MERMER", 234, "m2", user),
                new PriceList("NAKLIYE", 234, "adet", user),
                new PriceList("DOGRAMA_PROFILI", 234, "mtul", user),
                new PriceList("KAPI_PROFILI", 234, "mtul", user),
                new PriceList("MONTAJ_MALZEMESI", 234, "takim", user),
                new PriceList("SURME", 234, "mtul", user),
                new PriceList("WIN60", 234, "mtul", user),
                new PriceList("WIN70", 234, "mtul", user),
                new PriceList("WIN60_BEYAZ", 234, "mtul", user),
                new PriceList("WIN60_KAHVERENGI", 250, "mtul", user),
                new PriceList("WIN60_ANTRASIT", 260, "mtul", user),
                new PriceList("WIN70_BEYAZ", 244, "mtul", user),
                new PriceList("WIN70_KAHVERENGI", 260, "mtul", user),
                new PriceList("WIN70_ANTRASIT", 270, "mtul", user),
                new PriceList("SURME_BEYAZ", 234, "mtul", user),
                new PriceList("SURME_KAHVERENGI", 250, "mtul", user),
                new PriceList("SURME_ANTRASIT", 260, "mtul", user),
                new PriceList("BALKON_KILIDI", 300, "adet", user),
                new PriceList("BUZLU_CIFT_CAM", 500, "m2", user),
                new PriceList("CIFT_ACILIM_AKSESUARI", 39, "adet", user),
                new PriceList("BUZLU_ISI_CAM", 1, "m2", user),
                new PriceList("BUZLU_TEK_CAM", 2, "m2", user));

        priceListRepository.saveAll(defaultPriceLists);
    }
}
