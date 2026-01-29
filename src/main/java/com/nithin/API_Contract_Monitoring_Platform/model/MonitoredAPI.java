package com.nithin.API_Contract_Monitoring_Platform.model;
import java.time.LocalDateTime;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ApiStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name="monitored_api")
public class MonitoredAPI {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Integer id;
	
	@Column(nullable=false)
	private String apiName;
	
	@Column(nullable=false)
	private String specUrl;
	
	@Enumerated(EnumType.STRING)
	@Column(nullable=false)
	private ApiStatus status;
	
	@Column(nullable=false)
	private Boolean enabled = true;
	
	@Column(nullable=false)
	private Integer checkIntervalMinutes;
	
	@Column(nullable=false,updatable=false)
	private LocalDateTime createdAt;
	
	
	private LocalDateTime lastCheckedAt;
	
	@PrePersist
	public void Oncreate() {
		this.createdAt = LocalDateTime.now();
		this.status = ApiStatus.OK;
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public String getApiName() {
		return apiName;
	}

	public Boolean getEnabled() {
		return enabled;
	}

	public void setEnabled(Boolean enabled) {
		this.enabled = enabled;
	}

	public void setApiName(String apiName) {
		this.apiName = apiName;
	}

	public String getSpecUrl() {
		return specUrl;
	}

	public void setSpecUrl(String specUrl) {
		this.specUrl = specUrl;
	}

	public ApiStatus getStatus() {
		return status;
	}

	public void setStatus(ApiStatus status) {
		this.status = status;
	}

	public Integer getCheckIntervalMinutes() {
		return checkIntervalMinutes;
	}

	public void setCheckIntervalMinutes(Integer checkIntervalMinutes) {
		this.checkIntervalMinutes = checkIntervalMinutes;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public LocalDateTime getLastCheckedAt() {
		return lastCheckedAt;
	}

	public void setLastCheckedAt(LocalDateTime lastCheckedAt) {
		this.lastCheckedAt = lastCheckedAt;
	}

	public MonitoredAPI() {
		super();
		// TODO Auto-generated constructor stub
	}

	public MonitoredAPI(Integer id, String apiName, String specUrl, ApiStatus status, Boolean enabled,
			Integer checkIntervalMinutes, LocalDateTime createdAt, LocalDateTime lastCheckedAt) {
		super();
		this.id = id;
		this.apiName = apiName;
		this.specUrl = specUrl;
		this.status = status;
		this.enabled = enabled;
		this.checkIntervalMinutes = checkIntervalMinutes;
		this.createdAt = createdAt;
		this.lastCheckedAt = lastCheckedAt;
	}
	
	
}
