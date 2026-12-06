package com.example.eventportal.service;

import com.example.eventportal.entity.Speaker;
import com.example.eventportal.exception.ApiException;
import com.example.eventportal.repository.SessionRepository;
import com.example.eventportal.repository.SpeakerRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SpeakerService {

    private final SpeakerRepository speakers;
    private final SessionRepository sessions;

    public SpeakerService(SpeakerRepository speakers, SessionRepository sessions) {
        this.speakers = speakers;
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public List<Speaker> findAll() {
        return speakers.findAll(Sort.by("speakerName"));
    }

    @Transactional(readOnly = true)
    public Speaker findById(Long id) {
        return speakers.findById(id).orElseThrow(() -> ApiException.notFound("Speaker not found with id " + id));
    }

    public Speaker create(Speaker in) {
        in.setSpeakerId(null);
        if (speakers.existsByEmail(in.getEmail())) {
            throw ApiException.conflict("A speaker with this email already exists: " + in.getEmail());
        }
        return speakers.save(in);
    }

    public Speaker update(Long id, Speaker in) {
        Speaker speaker = findById(id);
        if (speakers.existsByEmailAndSpeakerIdNot(in.getEmail(), id)) {
            throw ApiException.conflict("A speaker with this email already exists: " + in.getEmail());
        }
        speaker.setSpeakerName(in.getSpeakerName());
        speaker.setOrganisation(in.getOrganisation());
        speaker.setEmail(in.getEmail());
        speaker.setPhone(in.getPhone());
        speaker.setExpertise(in.getExpertise());
        return speakers.save(speaker);
    }

    public void delete(Long id) {
        Speaker speaker = findById(id);
        if (sessions.countBySpeaker_SpeakerId(id) > 0) {
            throw ApiException.conflict("Speaker is assigned to sessions. Reassign or delete those sessions first.");
        }
        speakers.delete(speaker);
    }
}
