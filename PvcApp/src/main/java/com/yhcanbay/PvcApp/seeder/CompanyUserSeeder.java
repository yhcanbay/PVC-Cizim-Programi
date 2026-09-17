package com.yhcanbay.PvcApp.seeder;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;

@Component
@Order(1)
public class CompanyUserSeeder implements CommandLineRunner {

    @Autowired
    private CompanyUserRepository companyUserRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${app.initial-user.username:admin}")
    private String initialUsername;

    @Value("${app.initial-user.password:admin1234}")
    private String initialPassword;

    @Override
    public void run(String... args) {
        if (companyUserRepository.count() > 0) {
            return;
        }

        CompanyUser user = new CompanyUser();
        user.setUsername(initialUsername);
        user.setPassword(passwordEncoder.encode(initialPassword));
        companyUserRepository.save(user);
    }
}
