package com.abhishekgupta.portfolio.repository;

import com.abhishekgupta.portfolio.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import org.springframework.data.domain.Sort;

public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findByVisibleTrue(Sort sort);
}
