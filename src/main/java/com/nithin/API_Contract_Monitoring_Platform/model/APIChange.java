package com.nithin.API_Contract_Monitoring_Platform.model;

import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;

public class APIChange {

	private ChangeType type;
	private  String summary;
	public ChangeType getType() {
		return type;
	}
	public void setType(ChangeType type) {
		this.type = type;
	}
	public String getSummary() {
		return summary;
	}
	public void setSummary(String summary) {
		this.summary = summary;
	}
	public APIChange(ChangeType type, String summary) {
		super();
		this.type = type;
		this.summary = summary;
	}
	
	
}
