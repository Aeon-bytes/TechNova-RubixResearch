package com.rubixresearch.security;

import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRole;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

@Service
public class JwtService {
    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final byte[] secret;
    private final long expirationSeconds;

    public JwtService(
            @Value("${security.jwt.secret:change-this-development-secret-to-a-long-random-value}") String secret,
            @Value("${security.jwt.expiration-seconds:86400}") long expirationSeconds
    ) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = expirationSeconds;
    }

    public String generateToken(User user) {
        Instant now = Instant.now();
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        String role = UserRole.from(user.getRole()).name();
        String payload = base64Url("""
                {"sub":"%s","uid":"%s","role":"%s","iat":%d,"exp":%d}
                """.formatted(
                jsonEscape(user.getMail()),
                jsonEscape(user.getUserId()),
                role,
                now.getEpochSecond(),
                now.plusSeconds(expirationSeconds).getEpochSecond()
        ).trim());
        String signature = sign(header + "." + payload);
        return header + "." + payload + "." + signature;
    }

    public String extractUsername(String token) {
        return extractClaims(token).get("sub");
    }

    public boolean isTokenValid(String token, String username) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return false;
            }
            String expectedSignature = sign(parts[0] + "." + parts[1]);
            Map<String, String> claims = extractClaims(token);
            long expiresAt = Long.parseLong(claims.getOrDefault("exp", "0"));
            return constantTimeEquals(expectedSignature, parts[2])
                    && username.equals(claims.get("sub"))
                    && Instant.now().getEpochSecond() < expiresAt;
        } catch (RuntimeException ex) {
            return false;
        }
    }

    private Map<String, String> extractClaims(String token) {
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new IllegalArgumentException("Invalid token");
        }
        String json = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        return Map.of(
                "sub", readStringClaim(json, "sub"),
                "uid", readStringClaim(json, "uid"),
                "role", readStringClaim(json, "role"),
                "exp", readNumberClaim(json, "exp")
        );
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(secret, HMAC_ALGORITHM));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to sign token", ex);
        }
    }

    private String base64Url(String value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private boolean constantTimeEquals(String left, String right) {
        return MessageDigestHelper.equals(left.getBytes(StandardCharsets.UTF_8), right.getBytes(StandardCharsets.UTF_8));
    }

    private String jsonEscape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private String readStringClaim(String json, String name) {
        String marker = "\"" + name + "\":\"";
        int start = json.indexOf(marker);
        if (start < 0) {
            return "";
        }
        start += marker.length();
        int end = json.indexOf('"', start);
        return end < 0 ? "" : json.substring(start, end);
    }

    private String readNumberClaim(String json, String name) {
        String marker = "\"" + name + "\":";
        int start = json.indexOf(marker);
        if (start < 0) {
            return "0";
        }
        start += marker.length();
        int end = start;
        while (end < json.length() && Character.isDigit(json.charAt(end))) {
            end++;
        }
        return json.substring(start, end);
    }
}
