package com.city.Alertservice.service;

import com.city.Alertservice.expection.AlertException;
import com.city.Alertservice.model.Alert;
import com.city.Alertservice.repository.AlertRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;

    }

    public Alert createAlert(Alert alert) {

        if (alert.getTitle() == null || alert.getTitle().isBlank()) {
            throw new AlertException("Title cannot be empty");
        }

        if (alert.getMessage() == null || alert.getMessage().isBlank()) {
            throw new AlertException("Message cannot be empty");
        }

        if (alert.getTargetRole() == null || alert.getTargetRole().isBlank()) {
            throw new AlertException("Target role is required");
        }

        if (alert.getType() == null || alert.getType().isBlank()) {
            throw new AlertException("Alert type is required");
        }

        return alertRepository.save(alert);
    }

    public List<Alert> getNews() {
        return alertRepository.findByType("NEWS");
    }

    public List<Alert> getAlertsByRole(String role) {
        return alertRepository.findByTargetRole(role);
    }

    public List<Alert> getAlertsByType(String type) {
        return alertRepository.findByType(type);
    }

    public List<Alert> getAlertsByDepartment(String department) {
        return alertRepository.findByDepartment(department);
    }

    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    public Alert updateAlert(String id, Alert alert) {
        Alert existingAlert = alertRepository.findById(id)
                .orElseThrow(() -> new AlertException("Alert not found with id: " + id));

        if (alert.getTitle() != null)
            existingAlert.setTitle(alert.getTitle());
        if (alert.getMessage() != null)
            existingAlert.setMessage(alert.getMessage());
        if (alert.getType() != null)
            existingAlert.setType(alert.getType());
        if (alert.getPriority() != null)
            existingAlert.setPriority(alert.getPriority());
        if (alert.getTargetRole() != null)
            existingAlert.setTargetRole(alert.getTargetRole());
        if (alert.getDepartment() != null)
            existingAlert.setDepartment(alert.getDepartment());
        if (alert.getImage() != null)
            existingAlert.setImage(alert.getImage());
        if (alert.getCategory() != null)
            existingAlert.setCategory(alert.getCategory());
        if (alert.getLink() != null)
            existingAlert.setLink(alert.getLink());
        if (alert.getScheduledDate() != null)
            existingAlert.setScheduledDate(alert.getScheduledDate());

        return alertRepository.save(existingAlert);
    }

    public void deleteAlert(String id) {
        if (!alertRepository.existsById(id)) {
            throw new AlertException("Alert not found with id: " + id);
        }
        alertRepository.deleteById(id);
    }
}