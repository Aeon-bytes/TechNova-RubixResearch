package com.rubixresearch.paper;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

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

    @Field("citations_count")
    @JsonProperty("citations_count")
    @JsonAlias({"citationsCount", "citations", "citations_count"})
    private Integer citationsCount = 0;

    private List<String> assignedReviewerIds = new ArrayList<>();
    private List<PaperReview> reviews = new ArrayList<>();
    private LocalDateTime uploadDate = LocalDateTime.now();

    public Paper(String title, String author, String abstracts, List<String> keywords, String description, String status, Integer citationsCount) {
        this.title = title;
        this.author = author;
        this.abstracts = abstracts;
        this.keywords = keywords;
        this.description = description;
        this.status = status;
        this.citationsCount = citationsCount != null ? citationsCount : 0;
    }

    public Paper(String title, String author, String abstracts, List<String> keywords, String description, String status) {
        this(title, author, abstracts, keywords, description, status, 0);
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
