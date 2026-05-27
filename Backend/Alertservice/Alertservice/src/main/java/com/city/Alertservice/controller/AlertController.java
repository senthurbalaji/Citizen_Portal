package com.city.Alertservice.controller;

import com.city.Alertservice.model.Alert;
import com.city.Alertservice.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
        RequestMethod.DELETE, RequestMethod.OPTIONS })
public class AlertController {
    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @PostMapping
    public Alert createAlert(@RequestBody Alert alert) {
        return alertService.createAlert(alert);
    }

    @GetMapping("/role/{role}")
    public List<Alert> getAlertsByRole(@PathVariable String role) {
        return alertService.getAlertsByRole(role);
    }

    @GetMapping("/type/{type}")
    public List<Alert> getAlertsByType(@PathVariable String type) {
        return alertService.getAlertsByType(type);
    }

    @GetMapping("/news")
    public List<Alert> getNews() {
        return alertService.getNews();
    }

    @GetMapping("/department/{department}")
    public List<Alert> getAlertsByDepartment(@PathVariable String department) {
        return alertService.getAlertsByDepartment(department);

    }

    @GetMapping
    public List<Alert> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    @PutMapping("/{id}")
    public Alert updateAlert(@PathVariable String id, @RequestBody Alert alert) {
        return alertService.updateAlert(id, alert);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable String id) {
        alertService.deleteAlert(id);
        return ResponseEntity.noContent().build();
    }
}
