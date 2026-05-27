package com.city.ComplaintService.service;

import com.city.ComplaintService.exception.ResourceNotFoundException;
import com.city.ComplaintService.model.Complaint;
import com.city.ComplaintService.model.ComplaintStatus;
import com.city.ComplaintService.repository.ComplaintRepository;
import org.apache.coyote.BadRequestException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ComplaintService {

    private final ComplaintRepository repository;

    public ComplaintService(ComplaintRepository repository) {
        this.repository = repository;
    }

    public Complaint raiseComplaint(Complaint complaint) {
        complaint.setComplaintCode("CMP" + UUID.randomUUID().toString().substring(0, 5));
        complaint.setStatus(ComplaintStatus.PENDING);

        complaint.setCreatedAt(LocalDateTime.now());
        return repository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return repository.findAll();
    }

    public List<Complaint> getCitizenComplaints(String citizenId) {
        return repository.findByCitizenId(citizenId);
    }

    public Complaint assignStaff(String complaintId, String staffId) {
        Complaint complaint = repository.findById(complaintId).orElseThrow();
        complaint.setAssignedStaffId(staffId);
        complaint.setStatus(ComplaintStatus.IN_PROGRESS);

        return repository.save(complaint);
    }

    public Complaint updateStatus(String complaintId, ComplaintStatus status) {
        Complaint complaint = repository.findById(complaintId).orElseThrow();
        complaint.setStatus(status);
        return repository.save(complaint);
    }

    public Complaint verifyComplaint(String complaintId) {
        Complaint complaint = repository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + complaintId));

        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new ResourceNotFoundException("Complaint must be RESOLVED before verification");
        }

        complaint.setStatus(ComplaintStatus.VERIFIED);

        return repository.save(complaint);
    }

    public Complaint raiseComplaintWithImage(
            String title,
            String description,
            String category,
            String location,
            String citizenId,
            MultipartFile image) throws IOException {

        if (image == null || image.isEmpty()) {
            throw new BadRequestException("Image is mandatory");
        }

        String uploadDir = "uploads/";
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
        Path filePath = Paths.get(uploadDir + fileName);
        Files.write(filePath, image.getBytes());

        Complaint complaint = Complaint.builder()
                .title(title)
                .description(description)
                .category(category)
                .location(location)
                .citizenId(citizenId)
                .complaintCode("CMP" + System.currentTimeMillis())
                .status(ComplaintStatus.PENDING)
                .evidenceUrl(filePath.toString())
                .createdAt(java.time.LocalDateTime.now())
                .build();

        return repository.save(complaint);
    }

    public void deleteComplaint(String id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Complaint not found with id: " + id);
        }
        repository.deleteById(id);
    }

    public Complaint resolveComplaint(String id, String notes, MultipartFile image) throws IOException {
        Complaint complaint = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        if (image != null && !image.isEmpty()) {
            String uploadDir = "uploads/";
            File directory = new File(uploadDir);
            if (!directory.exists()) {
                directory.mkdirs();
            }
            String fileName = "RESOLVED_" + System.currentTimeMillis() + "_" + image.getOriginalFilename();
            Path filePath = Paths.get(uploadDir + fileName);
            Files.write(filePath, image.getBytes());
            complaint.setCompletionImage(filePath.toString());
        }

        complaint.setCompletionNotes(notes);
        complaint.setStatus(ComplaintStatus.RESOLVED);
        complaint.setResolvedAt(LocalDateTime.now());

        return repository.save(complaint);
    }

    public Complaint rateComplaint(String id, Integer rating, String comment) {
        Complaint complaint = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));
        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }
        complaint.setRating(rating);
        complaint.setRatingComment(comment);
        return repository.save(complaint);
    }

}
