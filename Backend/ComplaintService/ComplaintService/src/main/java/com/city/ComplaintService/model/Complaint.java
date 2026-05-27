package com.city.ComplaintService.model;

import com.city.ComplaintService.model.ComplaintStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Document(collection = "complaints")
public class Complaint {

    @Id
    private String id;

    private String complaintCode;
    @NotBlank(message = "Title is required")
    private String title;
    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Location is required")
    private String location;
    @NotBlank(message = "Citizen ID is required")
    private String citizenId;
    private String assignedStaffId;
    @NotNull
    private ComplaintStatus status;

    private String evidenceUrl;

    private String completionNotes;
    private String completionImage;
    private LocalDateTime resolvedAt;

    private Integer rating; // 1-5 star citizen rating
    private String ratingComment; // optional comment

    private LocalDateTime createdAt;
}