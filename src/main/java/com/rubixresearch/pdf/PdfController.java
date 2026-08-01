package com.rubixresearch.pdf;

import com.rubixresearch.pdf.dto.PdfExtractionResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pdf")
public class PdfController {

    private final PdfTextExtractorService pdfService;

    public PdfController(PdfTextExtractorService pdfService) {
        this.pdfService = pdfService;
    }

    @PostMapping(value = "/extract-text", consumes = "multipart/form-data", produces = "application/json")
    public ResponseEntity<?> extractText(@RequestParam("file") MultipartFile file) {
        // 1. Check for empty file
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Uploaded file is empty or missing."));
        }

        // 2. Validate file type
        String contentType = file.getContentType();
        if (contentType != null && !contentType.equalsIgnoreCase("application/pdf")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PDF files are supported."));
        }

        // 3. Process PDF and return JSON
        try {
            PdfExtractionResponse response = pdfService.extractTextFromPdf(file);
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process PDF", "details", e.getMessage()));
        }
    }
}