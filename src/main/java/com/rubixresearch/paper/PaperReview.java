package com.rubixresearch.paper;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class PaperReview {
    private String reviewerMail;
    private String decision;
    private String comments;
    private LocalDateTime reviewedAt = LocalDateTime.now();

    public PaperReview(String reviewerMail, String decision, String comments) {
        this.reviewerMail = reviewerMail;
        this.decision = decision;
        this.comments = comments;
    }
}
