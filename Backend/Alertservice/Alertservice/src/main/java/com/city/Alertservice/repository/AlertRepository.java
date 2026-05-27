package com.city.Alertservice.repository;

import com.city.Alertservice.model.Alert;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;


public interface AlertRepository extends MongoRepository<Alert, String> {
    List<Alert> findByTargetRole(String targetRole);

    List<Alert> findByType(String type);

    List<Alert> findByDepartment(String department);
}
