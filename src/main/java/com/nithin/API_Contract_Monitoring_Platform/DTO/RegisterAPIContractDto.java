package com.nithin.API_Contract_Monitoring_Platform.DTO;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class RegisterAPIContractDto {

    @NotBlank(message = "URL must not be empty")
    @Pattern(
        regexp = "^(http|https)://.*$",
        message = "URL must start with http:// or https://")
	private String url;
    
    
    public String getUrl() {
		return url;
	}


	public void setUrl(String url) {
		this.url = url;
	}


	public String getApiName() {
		return apiName;
	}


	public void setApiName(String apiName) {
		this.apiName = apiName;
	}


	public Integer getIntervalMinutes() {
		return intervalMinutes;
	}


	public void setIntervalMinutes(Integer intervalMinutes) {
		this.intervalMinutes = intervalMinutes;
	}


	@NotBlank(message = "API name must not be empty")
	private String apiName;
    
    
    @NotNull(message = "Interval is required")
    @Min(value = 1, message = "Interval must be at least 1 minute")
	private Integer intervalMinutes;
	
	
	
}
