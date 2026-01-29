package com.nithin.API_Contract_Monitoring_Platform.model;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name="api_spec_snapshot")
public class APISpecSnapshot {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	
	@ManyToOne(fetch=FetchType.LAZY)
	@JoinColumn(name="api_id" ,nullable=false)
	private MonitoredAPI api;
	
    @JdbcTypeCode(SqlTypes.JSON)
	@Column(columnDefinition="jsonb",nullable =false)
	private String specJson;
	
	
	@Column(nullable=false)
	private String specHash;
	
	@Column(nullable=false,updatable=false)
	private LocalDateTime lastCreatedAt;
	
	@PrePersist
	public void Oncreate() {
		this.lastCreatedAt=LocalDateTime.now();
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public MonitoredAPI getApi() {
		return api;
	}

	public void setApi(MonitoredAPI api) {
		this.api = api;
	}

	public String getSpecJson() {
		return specJson;
	}

	public void setSpecJson(String specJson) {
		this.specJson = specJson;
	}

	public String getSpecHash() {
		return specHash;
	}

	public void setSpecHash(String specHash) {
		this.specHash = specHash;
	}

	public LocalDateTime getLastCreatedAt() {
		return lastCreatedAt;
	}

	public void setLastCreatedAt(LocalDateTime lastCreatedAt) {
		this.lastCreatedAt = lastCreatedAt;
	}

	public APISpecSnapshot(Long id, MonitoredAPI api, String specJson, String specHash,
			LocalDateTime lastCreatedAt) {
		super();
		this.id = id;
		this.api = api;
		this.specJson = specJson;
		this.specHash = specHash;
		this.lastCreatedAt = lastCreatedAt;
	}

	public APISpecSnapshot() {
		super();
		// TODO Auto-generated constructor stub
	}
	
}
