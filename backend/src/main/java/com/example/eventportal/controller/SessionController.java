package com.example.eventportal.controller;

import com.example.eventportal.entity.Session;
import com.example.eventportal.service.SessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    /** Optional filter: GET /api/sessions?eventId=1 */
    @GetMapping
    public List<Session> getAll(@RequestParam(required = false) Long eventId) {
        return service.findAll(eventId);
    }

    @GetMapping("/{id}")
    public Session getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Session> create(@Valid @RequestBody Session body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Session update(@PathVariable Long id, @Valid @RequestBody Session body) {
        return service.update(id, body);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
