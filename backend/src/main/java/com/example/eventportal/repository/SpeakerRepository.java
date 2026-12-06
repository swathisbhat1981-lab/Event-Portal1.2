package com.example.eventportal.repository;

import com.example.eventportal.entity.Speaker;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpeakerRepository extends JpaRepository<Speaker, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailAndSpeakerIdNot(String email, Long speakerId);
}
