package com.rubixresearch.paper;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PaperRepo extends MongoRepository<Paper, String> {
    List findByPaperId(String paperId);
}
