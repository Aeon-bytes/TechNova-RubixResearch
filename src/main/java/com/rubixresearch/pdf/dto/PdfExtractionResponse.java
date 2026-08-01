package com.rubixresearch.pdf.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class PdfExtractionResponse {
    private String filename;
    private int totalPages;
    private List<String> pages;

    public PdfExtractionResponse(String filename, int totalPages, List<String> pages) {
        this.filename = filename;
        this.totalPages = totalPages;
        this.pages = pages;
    }
}