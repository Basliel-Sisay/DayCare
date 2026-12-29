package com.example.daycare_service.daycare;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SampleDaycareData {
    @Bean
    CommandLineRunner addSampleDaycares(DaycareRepository repository) {
        return args -> {
            addIfMissing(repository, new Daycare("SAMPLE - Bole Child Care", "Bole, Addis Ababa",
                    8.995, 38.787, 6500, 4.2, 4.1, true));
            addIfMissing(repository, new Daycare("SAMPLE - Kazanchis Early Learning", "Kazanchis, Addis Ababa",
                    9.018, 38.766, 5800, 4.0, 4.3, true));
            addIfMissing(repository, new Daycare("SAMPLE - Sar Bet Daycare", "Sar Bet, Addis Ababa",
                    8.986, 38.757, 5200, null, null, true));
        };
    }

    private void addIfMissing(DaycareRepository repository, Daycare daycare) {
        if (repository.findByName(daycare.getName()).isEmpty()) {
            repository.save(daycare);
        }
    }
}
