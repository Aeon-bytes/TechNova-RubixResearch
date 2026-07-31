package com.rubixresearch.paper;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "papers")
public class Paper {

    @Id
    private String paperId;

    @NotBlank
    private String title;

    private String author;
    private String abstracts;
    private List<String> keywords;
    private String description;
    private String status;       // pending, approved, rejected
    private List<String> assignedReviewerIds = new ArrayList<>();
    private List<PaperReview> reviews = new ArrayList<>();
    private LocalDateTime uploadDate = LocalDateTime.now();

    public Paper(String title, String author, String abstracts, List<String> keywords, String description, String status) {
        this.title = title;
        this.author = author;
        this.abstracts = abstracts;
        this.keywords = keywords;
        this.description = description;
        this.status = status;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Paper paper)) return false;
        return paperId != null && Objects.equals(paperId, paper.paperId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(paperId);
    }
}
