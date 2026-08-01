package com.rubixresearch.pdf;

import com.rubixresearch.pdf.dto.PdfExtractionResponse;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.io.MemoryUsageSetting;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class PdfTextExtractorService {

    public PdfExtractionResponse extractTextFromPdf(MultipartFile file) throws IOException {
        List<String> pagesText = new ArrayList<>();

        // Buffer up to 10MB in RAM; offload to temporary disk buffer for larger PDFs
        MemoryUsageSetting memorySetting = MemoryUsageSetting.setupMixed(10 * 1024 * 1024);

        try (PDDocument document = Loader.loadPDF(file.getBytes(), String.valueOf(memorySetting))) {
            PDFTextStripper stripper = new PDFTextStripper();

            // Explicitly enforce system standard line & word separators
            stripper.setLineSeparator("\n");
            stripper.setWordSeparator(" ");

            int totalPages = document.getNumberOfPages();

            // Loop through pages individually to preserve structure
            for (int i = 1; i <= totalPages; i++) {
                stripper.setStartPage(i);
                stripper.setEndPage(i);
                pagesText.add(stripper.getText(document));
            }

            return new PdfExtractionResponse(
                    file.getOriginalFilename(),
                    totalPages,
                    pagesText
            );
        }
    }
}