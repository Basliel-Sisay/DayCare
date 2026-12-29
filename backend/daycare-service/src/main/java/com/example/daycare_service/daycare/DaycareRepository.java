package com.example.daycare_service.daycare;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DaycareRepository extends JpaRepository<Daycare, Long> {
    Optional<Daycare> findByName(String name);
}
