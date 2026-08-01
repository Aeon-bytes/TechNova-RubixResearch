package com.rubixresearch.paper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rubixresearch.exception.GlobalExceptionHandler;
import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import com.rubixresearch.paper.dto.ReviewRequestDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class PaperControllerTest {

    private MockMvc mockMvc;

    @Mock
    private PaperService paperService;

    @InjectMocks
    private PaperController paperController;

    private ObjectMapper objectMapper = new ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
    private PaperResponseDTO samplePaperResponse;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(paperController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        samplePaperResponse = new PaperResponseDTO(
                "paper-1",
                "Deep Learning Systems",
                "Alice Author",
                "Abstract",
                List.of("AI", "ML"),
                "Desc",
                "PENDING",
                5,
                List.of(),
                List.of(),
                LocalDateTime.now()
        );
    }

    @Test
    void testGetAllPapers() throws Exception {
        when(paperService.getAllPapers()).thenReturn(List.of(samplePaperResponse));

        mockMvc.perform(get("/api/v1/papers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Deep Learning Systems"));
    }

    @Test
    void testGetPaperByIdSuccess() throws Exception {
        when(paperService.getPaperById("paper-1")).thenReturn(samplePaperResponse);

        mockMvc.perform(get("/api/v1/papers/paper-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paperId").value("paper-1"));
    }

    @Test
    void testAddPaper() throws Exception {
        PaperRequestDTO request = new PaperRequestDTO("Deep Learning Systems", "Alice Author", "Abstract", List.of("AI"), "Desc", "PENDING", 5);
        when(paperService.insertPaper(any(PaperRequestDTO.class))).thenReturn(samplePaperResponse);

        mockMvc.perform(post("/api/v1/papers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Deep Learning Systems"));
    }

    @Test
    void testAssignReviewer() throws Exception {
        when(paperService.assignReviewer("paper-1", "staff-1")).thenReturn(samplePaperResponse);

        mockMvc.perform(post("/api/v1/papers/paper-1/assign-reviewer/staff-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paperId").value("paper-1"));
    }

    @Test
    void testReviewPaper() throws Exception {
        ReviewRequestDTO request = new ReviewRequestDTO("APPROVED", "Looks solid.");
        when(paperService.addReview(eq("paper-1"), any(ReviewRequestDTO.class))).thenReturn(samplePaperResponse);

        mockMvc.perform(post("/api/v1/papers/paper-1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void testGetMyLibrary() throws Exception {
        when(paperService.getCurrentUserLibrary()).thenReturn(List.of(samplePaperResponse));

        mockMvc.perform(get("/api/v1/papers/library/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void testSavePaperToLibrary() throws Exception {
        when(paperService.savePaperToCurrentUserLibrary("paper-1")).thenReturn(List.of("paper-1"));

        mockMvc.perform(post("/api/v1/papers/paper-1/library"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("paper-1"));
    }

    @Test
    void testRemovePaperFromLibrary() throws Exception {
        when(paperService.removePaperFromCurrentUserLibrary("paper-1")).thenReturn(List.of());

        mockMvc.perform(delete("/api/v1/papers/paper-1/library"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void testDeletePaper() throws Exception {
        doNothing().when(paperService).deletePaper("paper-1");

        mockMvc.perform(delete("/api/v1/papers/paper-1"))
                .andExpect(status().isNoContent());

        verify(paperService).deletePaper("paper-1");
    }
}
