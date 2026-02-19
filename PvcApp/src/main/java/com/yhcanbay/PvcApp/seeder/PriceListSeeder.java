package com.yhcanbay.PvcApp.seeder;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.repository.PriceListRepository;

@Component
public class PriceListSeeder implements CommandLineRunner {

    @Autowired
    private PriceListRepository priceListRepository;

    @Autowired
    private CompanyUserRepository companyUserRepository;

    @Override
    public void run(String... args) throws Exception {
        if (priceListRepository.count() == 0) {

            Optional<CompanyUser> optional = companyUserRepository.findById((long) 1);

            if (optional.isEmpty()) {
                throw new Exception("Kullanıcı Bulunamadı");
            }

            List<PriceList> defaultPriceLists = List.of(
                    // Kilitler ve Aksesuarlar (Adet)
                    new PriceList("KILITLI_KAPI_KILIDI", 234, "adet", optional.get()),
                    new PriceList("WC_KILIDI", 234, "adet", optional.get()),
                    new PriceList("IC_KAPI_KILIDI", 234, "adet", optional.get()),
                    new PriceList("VASISTAS_AKSESUARI", 234, "adet", optional.get()),

                    // Camlar ve Paneller (m2)
                    new PriceList("TEK_CAM", 234, "m2", optional.get()),
                    new PriceList("CIFT_CAM", 234, "m2", optional.get()),

                    // Aksesuar
                    new PriceList("TEK_ACILIM_ISPANYOLET", 234, "adet", optional.get()),

                    // Camlar ve Diğer Yüzeyler (m2)
                    new PriceList("ISI_CAM", 234, "m2", optional.get()),
                    new PriceList("LAMBIRI", 234, "m2", optional.get()),
                    new PriceList("SINERJI", 234, "m2", optional.get()),
                    new PriceList("SIVA_TAMIRI", 234, "m2", optional.get()),
                    new PriceList("MERMER", 234, "m2", optional.get()),

                    // Hizmet ve Profil (Adet / mtul)
                    new PriceList("NAKLIYE", 234, "adet", optional.get()),
                    new PriceList("DOGRAMA_PROFILI", 234, "mtul", optional.get()),
                    new PriceList("KAPI_PROFILI", 234, "mtul", optional.get()),
                    new PriceList("MONTAJ_MALZEMESI", 234, "takım", optional.get()), // Görselde 'takım'

                    // Profiller (mtul)
                    new PriceList("SURME", 234, "mtul", optional.get()),
                    new PriceList("WIN60", 234, "mtul", optional.get()),
                    new PriceList("WIN70", 234, "mtul", optional.get()),

                    // Renkli Profiller (Fiyatları görseldeki gibi güncelledim)
                    new PriceList("WIN60_BEYAZ", 234, "mtul", optional.get()),
                    new PriceList("WIN60_KAHVERENGI", 250, "mtul", optional.get()),
                    new PriceList("WIN60_ANTRASIT", 260, "mtul", optional.get()),
                    new PriceList("WIN70_BEYAZ", 244, "mtul", optional.get()),
                    new PriceList("WIN70_KAHVERENGI", 260, "mtul", optional.get()),
                    new PriceList("WIN70_ANTRASIT", 270, "mtul", optional.get()),

                    // Sürme Serileri
                    new PriceList("SURME_BEYAZ", 234, "mtul", optional.get()),
                    new PriceList("SURME_KAHVERENGI", 250, "mtul", optional.get()),
                    new PriceList("SURME_ANTRASIT", 260, "mtul", optional.get()),

                    // Diğerleri (Listenin sonundaki ekler)
                    new PriceList("BALKON_KILIDI", 300, "adet", optional.get()),
                    new PriceList("BUZLU_CIFT_CAM", 500, "m2", optional.get()),
                    new PriceList("CIFT_ACILIM_AKSESUARI", 39, "adet", optional.get()),
                    new PriceList("BUZLU_ISI_CAM", 1, "m2", optional.get()),
                    new PriceList("BUZLU_TEK_CAM", 2, "m2", optional.get()));

            priceListRepository.saveAll(defaultPriceLists);
            return;
        }
    }

}
