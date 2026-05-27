package com.city.ComplaintService.controller;

import jakarta.validation.Valid;

import com.city.ComplaintService.model.Complaint;
import com.city.ComplaintService.model.ComplaintStatus;
import com.city.ComplaintService.service.ComplaintService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    @PostMapping(consumes = "multipart/form-data")
    public Complaint raiseComplaint(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("location") String location,
            @RequestParam("citizenId") String citizenId,
            @RequestParam("image") MultipartFile image) throws Exception {

        return service.raiseComplaintWithImage(
                title, description, category, location, citizenId, image);
    }

    @GetMapping
    public List<Complaint> getAllComplaints() {
        return service.getAllComplaints();
    }

    @GetMapping("/citizen/{citizenId}")
    public List<Complaint> getCitizenComplaints(@PathVariable String citizenId) {
        return service.getCitizenComplaints(citizenId);
    }

    @PutMapping("/{id}/assign/{staffId}")
    public Complaint assignStaff(@PathVariable String id, @PathVariable String staffId) {
        return service.assignStaff(id, staffId);
    }

    @PutMapping("/{id}/status/{status}")
    public Complaint updateStatus(@PathVariable String id,
            @PathVariable ComplaintStatus status) {
        return service.updateStatus(id, status);
    }

    @PutMapping("/{id}/verify")
    public Complaint verifyComplaint(@PathVariable String id) {
        return service.verifyComplaint(id);
    }

    @PutMapping(value = "/{id}/resolve", consumes = "multipart/form-data")
    public Complaint resolveComplaint(
            @PathVariable String id,
            @RequestParam("notes") String notes,
            @RequestParam(value = "image", required = false) MultipartFile image) throws Exception {
        return service.resolveComplaint(id, notes, image);
    }

    @PutMapping("/{id}/rate")
    public Complaint rateComplaint(
            @PathVariable String id,
            @RequestParam Integer rating,
            @RequestParam(required = false, defaultValue = "") String comment) {
        return service.rateComplaint(id, rating, comment);
    }

}