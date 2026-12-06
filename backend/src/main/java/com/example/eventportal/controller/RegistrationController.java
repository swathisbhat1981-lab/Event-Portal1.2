package com.example.eventportal.controller;

import com.example.eventportal.entity.Registration;
import com.example.eventportal.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    private final RegistrationService service;

    public RegistrationController(RegistrationService service) {
        this.service = service;
    }

    /** Optional filter: GET /api/registrations?eventId=1 */
    @GetMapping
    public List<Registration> getAll(@RequestParam(required = false) Long eventId) {
        return service.findAll(eventId);
    }

    @GetMapping("/{id}")
    public Registration getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Registration> create(@Valid @RequestBody Registration body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Registration update(@PathVariable Long id, @Valid @RequestBody Registration body) {
        return service.update(id, body);
    }

    /** Status-based cancellation: PATCH /api/registrations/5/cancel */
    @PatchMapping("/{id}/cancel")
    public Registration cancel(@PathVariable Long id) {
        return service.cancel(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
