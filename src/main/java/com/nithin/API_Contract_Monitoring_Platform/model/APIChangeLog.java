package com.nithin.API_Contract_Monitoring_Platform.model;
import java.time.LocalDateTime;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
@Entity
@Table(name="api_change_log")
public class APIChangeLog {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "api_id" ,nullable=false)
	private MonitoredAPI api;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "new_snapshot_id",nullable=false)
	private APISpecSnapshot newSnapshot;
	
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name="old_snapshot_id",nullable=false)
	private APISpecSnapshot oldSnapshot;
	
	
	@Enumerated(EnumType.STRING)
	private ChangeType changeType;
	
	@Column(nullable=false)
	private Boolean acknowledged = false;
	
	@Column(columnDefinition="TEXT",nullable=false)
	private String changeSummary;
	
	
	private String acknowledgedBy;
	
	private LocalDateTime acknowledgedAt;
	
	@Column(nullable=false,updatable=false)
	private LocalDateTime createdAt;
	
	@PrePersist
	public void onCreate() {
		this.createdAt=LocalDateTime.now();
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public MonitoredAPI getApi() {
		return api;
	}

	public void setApi(MonitoredAPI api) {
		this.api = api;
	}

	public APISpecSnapshot getNewSnapshot() {
		return newSnapshot;
	}

	public void setNewSnapshot(APISpecSnapshot newSnapshot) {
		this.newSnapshot = newSnapshot;
	}

	public APISpecSnapshot getOldSnapshot() {
		return oldSnapshot;
	}

	public void setOldSnapshot(APISpecSnapshot oldSnapshot) {
		this.oldSnapshot = oldSnapshot;
	}

	public ChangeType getChangeType() {
		return changeType;
	}

	public void setChangeType(ChangeType changeType) {
		this.changeType = changeType;
	}

	public Boolean getAcknowledged() {
		return acknowledged;
	}

	public void setAcknowledged(Boolean acknowledged) {
		this.acknowledged = acknowledged;
	}

	public String getChangeSummary() {
		return changeSummary;
	}

	public void setChangeSummary(String changeSummary) {
		this.changeSummary = changeSummary;
	}

	public String getAcknowledgedBy() {
		return acknowledgedBy;
	}

	public void setAcknowledgedBy(String acknowledgedBy) {
		this.acknowledgedBy = acknowledgedBy;
	}

	public LocalDateTime getAcknowledgedAt() {
		return acknowledgedAt;
	}

	public void setAcknowledgedAt(LocalDateTime acknowledgedAt) {
		this.acknowledgedAt = acknowledgedAt;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public APIChangeLog(Integer id, MonitoredAPI api, APISpecSnapshot newSnapshot, APISpecSnapshot oldSnapshot,
			ChangeType changeType, Boolean acknowledged, String changeSummary, String acknowledgedBy,
			LocalDateTime acknowledgedAt) {
		super();
		this.id = id;
		this.api = api;
		this.newSnapshot = newSnapshot;
		this.oldSnapshot = oldSnapshot;
		this.changeType = changeType;
		this.acknowledged = acknowledged;
		this.changeSummary = changeSummary;
		this.acknowledgedBy = acknowledgedBy;
		this.acknowledgedAt = acknowledgedAt;
	}

	public APIChangeLog() {
		super();
		// TODO Auto-generated constructor stub
	}
	

}
