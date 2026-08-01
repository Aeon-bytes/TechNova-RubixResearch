package com.rubixresearch.paper;

import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import com.rubixresearch.paper.dto.ReviewRequestDTO;
import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaperServiceTest {

    @Mock
    private PaperRepo paperRepo;

    @Mock
    private UserRepo userRepo;

    @InjectMocks
    private PaperService paperService;

    private Paper samplePaper;
    private User staffUser;
    private User studentUser;

    @BeforeEach
    void setUp() {
        samplePaper = new Paper(
                "Quantum Machine Learning",
                "Dr. Smith",
                "Abstract text",
                List.of("quantum", "ml"),
                "Full description",
                "PENDING",
                10
        );
        samplePaper.setPaperId("paper-1");

        staffUser = new User("Staff Person", "staff@example.com", "pwd", "STAFF", "CS", "active");
        staffUser.setUserId("staff-1");

        studentUser = new User("Student Person", "student@example.com", "pwd", "STUDENT", "CS", "active");
        studentUser.setUserId("student-1");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void testGetAllPapers() {
        when(paperRepo.findAll()).thenReturn(List.of(samplePaper));

        List<PaperResponseDTO> result = paperService.getAllPapers();
        assertEquals(1, result.size());
        assertEquals("Quantum Machine Learning", result.get(0).title());
    }

    @Test
    void testInsertPaper() {
        PaperRequestDTO request = new PaperRequestDTO("Quantum Machine Learning", "Dr. Smith", "Abstract text", List.of("quantum"), "Desc", "PENDING", 5);
        when(paperRepo.save(any(Paper.class))).thenReturn(samplePaper);

        PaperResponseDTO result = paperService.insertPaper(request);
        assertNotNull(result);
        assertEquals("Quantum Machine Learning", result.title());
    }

    @Test
    void testGetPaperByIdSuccess() {
        when(paperRepo.findById("paper-1")).thenReturn(Optional.of(samplePaper));

        PaperResponseDTO result = paperService.getPaperById("paper-1");
        assertEquals("paper-1", result.paperId());
    }

    @Test
    void testGetPaperByIdNotFound() {
        when(paperRepo.findById("paper-99")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> paperService.getPaperById("paper-99"));
    }

    @Test
    void testAssignReviewerSuccess() {
        when(paperRepo.findById("paper-1")).thenReturn(Optional.of(samplePaper));
        when(userRepo.findById("staff-1")).thenReturn(Optional.of(staffUser));
        when(paperRepo.save(any(Paper.class))).thenAnswer(i -> i.getArgument(0));

        PaperResponseDTO response = paperService.assignReviewer("paper-1", "staff-1");
        assertTrue(response.assignedReviewerIds().contains("staff-1"));
    }

    @Test
    void testAssignReviewerNonStaffFails() {
        when(paperRepo.findById("paper-1")).thenReturn(Optional.of(samplePaper));
        when(userRepo.findById("student-1")).thenReturn(Optional.of(studentUser));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> paperService.assignReviewer("paper-1", "student-1"));
        assertEquals("Only STAFF users can be assigned for review", ex.getMessage());
    }

    @Test
    void testAddReviewAssignedStaffSuccess() {
        samplePaper.setAssignedReviewerIds(new ArrayList<>(List.of("staff-1")));
        when(paperRepo.findById("paper-1")).thenReturn(Optional.of(samplePaper));
        when(userRepo.findByMail("staff@example.com")).thenReturn(Optional.of(staffUser));
        when(paperRepo.save(any(Paper.class))).thenAnswer(i -> i.getArgument(0));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("staff@example.com", null, List.of())
        );

        ReviewRequestDTO reviewRequest = new ReviewRequestDTO("APPROVED", "Great paper!");
        PaperResponseDTO response = paperService.addReview("paper-1", reviewRequest);

        assertEquals("APPROVED", response.status());
        assertEquals(1, response.reviews().size());
        assertEquals("Great paper!", response.reviews().get(0).getComments());
    }

    @Test
    void testAddReviewUnassignedStaffFails() {
        samplePaper.setAssignedReviewerIds(new ArrayList<>());
        when(paperRepo.findById("paper-1")).thenReturn(Optional.of(samplePaper));
        when(userRepo.findByMail("staff@example.com")).thenReturn(Optional.of(staffUser));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("staff@example.com", null, List.of())
        );

        ReviewRequestDTO reviewRequest = new ReviewRequestDTO("APPROVED", "Great paper!");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> paperService.addReview("paper-1", reviewRequest));
        assertEquals("Staff user is not assigned to review this paper", ex.getMessage());
    }

    @Test
    void testSavePaperToCurrentUserLibrary() {
        when(paperRepo.existsById("paper-1")).thenReturn(true);
        when(userRepo.findByMail("student@example.com")).thenReturn(Optional.of(studentUser));
        when(userRepo.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("student@example.com", null, List.of())
        );

        List<String> library = paperService.savePaperToCurrentUserLibrary("paper-1");
        assertTrue(library.contains("paper-1"));
    }

    @Test
    void testRemovePaperFromCurrentUserLibrary() {
        studentUser.setSavedPaperIds(new ArrayList<>(List.of("paper-1")));
        when(userRepo.findByMail("student@example.com")).thenReturn(Optional.of(studentUser));
        when(userRepo.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("student@example.com", null, List.of())
        );

        List<String> library = paperService.removePaperFromCurrentUserLibrary("paper-1");
        assertFalse(library.contains("paper-1"));
    }
}
