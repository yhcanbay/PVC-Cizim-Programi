package com.yhcanbay.PvcApp.seeder;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.yhcanbay.PvcApp.entity.State;
import com.yhcanbay.PvcApp.repository.StateRepository;

@Component
public class StateSeeder implements CommandLineRunner {

    @Autowired
    private StateRepository stateRepository;

    @Override
    public void run(String... args) throws Exception {
        if (stateRepository.count() == 0) {
            List<State> dataList = List.of(
                    new State("TEKLIF_VERILDI"),
                    new State("ONAYLANDI"));
            stateRepository.saveAll(dataList);
        }
    }

}
