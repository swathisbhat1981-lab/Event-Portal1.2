-- =====================================================================
-- Event Venue and Registration Management System  -  MySQL schema
-- Engine: InnoDB   |   Run in MySQL Workbench (or: mysql -u root -p < schema.sql)
-- Table and column names match the JPA entities in the Spring Boot backend.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS event_portal
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE event_portal;

-- Drop in child-to-parent order so the script can be re-run safely
DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS speakers;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS venues;

-- ---------------------------------------------------------------------
-- VENUES : a place that can host many sessions
-- ---------------------------------------------------------------------
CREATE TABLE venues (
    venue_id    BIGINT       NOT NULL AUTO_INCREMENT,
    venue_code  VARCHAR(20)  NOT NULL,
    venue_name  VARCHAR(100) NOT NULL,
    address     VARCHAR(255) NOT NULL,
    city        VARCHAR(60)  NOT NULL,
    capacity    INT          NOT NULL,
    facilities  VARCHAR(255) NULL,
    PRIMARY KEY (venue_id),
    CONSTRAINT uk_venue_code UNIQUE (venue_code),
    CONSTRAINT chk_venue_capacity CHECK (capacity > 0)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- EVENTS : a conference / workshop / internal event
-- ---------------------------------------------------------------------
CREATE TABLE events (
    event_id     BIGINT       NOT NULL AUTO_INCREMENT,
    event_code   VARCHAR(20)  NOT NULL,
    event_name   VARCHAR(120) NOT NULL,
    event_type   VARCHAR(40)  NOT NULL,
    start_date   DATE         NOT NULL,
    end_date     DATE         NOT NULL,
    description  VARCHAR(500) NULL,
    event_status VARCHAR(20)  NOT NULL,
    PRIMARY KEY (event_id),
    CONSTRAINT uk_event_code UNIQUE (event_code),
    CONSTRAINT chk_event_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_event_status CHECK (event_status IN ('PLANNED','OPEN','ONGOING','COMPLETED','CANCELLED'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- SPEAKERS : a person who can be assigned to many sessions
-- ---------------------------------------------------------------------
CREATE TABLE speakers (
    speaker_id   BIGINT       NOT NULL AUTO_INCREMENT,
    speaker_name VARCHAR(100) NOT NULL,
    organisation VARCHAR(100) NOT NULL,
    email        VARCHAR(120) NOT NULL,
    phone        VARCHAR(20)  NOT NULL,
    expertise    VARCHAR(150) NULL,
    PRIMARY KEY (speaker_id),
    CONSTRAINT uk_speaker_email UNIQUE (email)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- SESSIONS : belongs to ONE event, held at ONE venue, presented by ONE speaker
-- ---------------------------------------------------------------------
CREATE TABLE sessions (
    session_id       BIGINT       NOT NULL AUTO_INCREMENT,
    event_id         BIGINT       NOT NULL,
    venue_id         BIGINT       NOT NULL,
    speaker_id       BIGINT       NOT NULL,
    session_title    VARCHAR(150) NOT NULL,
    start_date_time  DATETIME     NOT NULL,
    end_date_time    DATETIME     NOT NULL,
    session_capacity INT          NOT NULL,
    PRIMARY KEY (session_id),
    CONSTRAINT fk_session_event   FOREIGN KEY (event_id)   REFERENCES events   (event_id),
    CONSTRAINT fk_session_venue   FOREIGN KEY (venue_id)   REFERENCES venues   (venue_id),
    CONSTRAINT fk_session_speaker FOREIGN KEY (speaker_id) REFERENCES speakers (speaker_id),
    CONSTRAINT chk_session_time     CHECK (end_date_time > start_date_time),
    CONSTRAINT chk_session_capacity CHECK (session_capacity > 0),
    INDEX idx_session_venue_time   (venue_id,   start_date_time, end_date_time),
    INDEX idx_session_speaker_time (speaker_id, start_date_time, end_date_time)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- REGISTRATIONS : one attendee registered for one event
-- ---------------------------------------------------------------------
CREATE TABLE registrations (
    registration_id     BIGINT       NOT NULL AUTO_INCREMENT,
    event_id            BIGINT       NOT NULL,
    attendee_name       VARCHAR(100) NOT NULL,
    attendee_email      VARCHAR(120) NOT NULL,
    phone               VARCHAR(20)  NOT NULL,
    registration_date   DATE         NOT NULL,
    registration_status VARCHAR(20)  NOT NULL,
    PRIMARY KEY (registration_id),
    CONSTRAINT fk_registration_event FOREIGN KEY (event_id) REFERENCES events (event_id),
    CONSTRAINT chk_registration_status CHECK (registration_status IN ('ACTIVE','CANCELLED')),
    INDEX idx_registration_event_status (event_id, registration_status)
) ENGINE = InnoDB;

CREATE USER 'eventuser'@'localhost' IDENTIFIED BY 'Event12345';
GRANT ALL PRIVILEGES ON *.* TO 'eventuser'@'localhost';
FLUSH PRIVILEGES;

