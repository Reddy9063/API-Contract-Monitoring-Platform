package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

import org.springframework.stereotype.Component;
@Component
public class SpecHashGenerator {
	
	
	public String generateHash(String normalizedJson) {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] encodedHash = digest.digest(
					normalizedJson.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(encodedHash);		}
		catch(Exception e) {
			throw new RuntimeException("Hashing failed", e);
		}
	}

}
