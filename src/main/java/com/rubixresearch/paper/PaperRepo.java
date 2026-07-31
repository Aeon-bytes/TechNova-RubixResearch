package com.rubixresearch.paper;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PaperRepo extends MongoRepository<Paper, String> {
}
