package com.city.Alertservice.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "alerts")
public class Alert {
    @Id
    private String id;

    private String title;
    private String message;

    private String type;
    private String priority;

    private String targetRole;
    private String department;

    private String image;
    private String category;
    private String link;

    // Store as String to avoid type mismatch with existing MongoDB documents
    @Field("scheduledDate")
    private String scheduledDate;
}
