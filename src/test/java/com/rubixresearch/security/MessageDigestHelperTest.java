package com.rubixresearch.security;

import org.junit.jupiter.api.Test;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class MessageDigestHelperTest {

    @Test
    void testEqualsWithMatchingArrays() {
        byte[] a = "secretToken123".getBytes(StandardCharsets.UTF_8);
        byte[] b = "secretToken123".getBytes(StandardCharsets.UTF_8);

        assertTrue(MessageDigestHelper.equals(a, b));
    }

    @Test
    void testEqualsWithDifferentLengthArrays() {
        byte[] a = "secret".getBytes(StandardCharsets.UTF_8);
        byte[] b = "secret123".getBytes(StandardCharsets.UTF_8);

        assertFalse(MessageDigestHelper.equals(a, b));
    }

    @Test
    void testEqualsWithSameLengthDifferentContent() {
        byte[] a = "secret1".getBytes(StandardCharsets.UTF_8);
        byte[] b = "secret2".getBytes(StandardCharsets.UTF_8);

        assertFalse(MessageDigestHelper.equals(a, b));
    }
}
