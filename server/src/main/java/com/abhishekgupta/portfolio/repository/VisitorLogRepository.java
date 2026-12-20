package com.abhishekgupta.portfolio.repository;

import com.abhishekgupta.portfolio.model.VisitorLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.Instant;
import java.util.Optional;

public interface VisitorLogRepository extends MongoRepository<VisitorLog, String> {
    Optional<VisitorLog> findBySessionId(String sessionId);
    long countByVisitedAtAfter(Instant since);
}
