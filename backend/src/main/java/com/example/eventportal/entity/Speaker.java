package com.example.eventportal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.*;

/** A person who presents sessions. One speaker can be assigned to many sessions. */
@Entity
@Table(name = "speakers", uniqueConstraints = {@UniqueConstraint(name = "uk_speaker_email", columnNames = "email")})
public class Speaker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "speaker_id")
    private Long speakerId;

    @NotBlank(message = "Speaker name is required")
    @Size(max = 100, message = "Speaker name must be at most 100 characters")
    @Column(name = "speaker_name", nullable = false, length = 100)
    private String speakerName;

    @NotBlank(message = "Organisation is required")
    @Size(max = 100, message = "Organisation must be at most 100 characters")
    @Column(name = "organisation", nullable = false, length = 100)
    private String organisation;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    @Size(max = 120, message = "Email must be at most 120 characters")
    @Column(name = "email", nullable = false, length = 120)
    private String email;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9+\\-\\s]{7,15}$", message = "Phone must be 7 to 15 digits (digits, +, - and spaces only)")
    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Size(max = 150, message = "Expertise must be at most 150 characters")
    @Column(name = "expertise", length = 150)
    private String expertise;

    public Long getSpeakerId() {
        return speakerId;
    }

    public void setSpeakerId(Long speakerId) {
        this.speakerId = speakerId;
    }

    public String getSpeakerName() {
        return speakerName;
    }

    public void setSpeakerName(String speakerName) {
        this.speakerName = speakerName;
    }

    public String getOrganisation() {
        return organisation;
    }

    public void setOrganisation(String organisation) {
        this.organisation = organisation;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getExpertise() {
        return expertise;
    }

    public void setExpertise(String expertise) {
        this.expertise = expertise;
    }
}
