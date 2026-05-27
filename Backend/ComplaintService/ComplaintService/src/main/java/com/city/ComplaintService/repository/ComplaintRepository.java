package com.city.ComplaintService.repository;

import com.city.ComplaintService.model.Complaint;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ComplaintRepository extends MongoRepository<Complaint, String> {

    List<Complaint> findByCitizenId(String citizenId);

    List<Complaint> findByStatus(String status);
}