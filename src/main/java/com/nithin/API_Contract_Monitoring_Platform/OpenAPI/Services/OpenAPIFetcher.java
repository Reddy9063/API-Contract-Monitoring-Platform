package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class OpenAPIFetcher {
	
    private RestTemplate restTemplate;
	
	
	public OpenAPIFetcher(RestTemplate restTemplate) {
		this.restTemplate = restTemplate;
	}
	
	public String fetch(String specUrl) {
		try {
			ResponseEntity<String> response = restTemplate.getForEntity(specUrl,String.class);
			if(response.getStatusCode().is2xxSuccessful()) {
				return response.getBody();
			}
			else {
				throw new RuntimeException("Server exists but gave error: "+response.getStatusCode());
			}
		}
		catch(Exception e) {
			throw new RuntimeException("Couldn't reach the URL: "+specUrl,e);
		}
	}


}
