package com.nithin.API_Contract_Monitoring_Platform.DTO;

public class ResponseAPIContractDto {
	
	
	private Integer id;
	
	private String name;
	
	private Integer Time;
	
	private String message;

	public Integer getId() {
		return id;
	}

	public void setId(Integer long1) {
		this.id = long1;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Integer getTime() {
		return Time;
	}

	public void setTime(Integer time) {
		Time = time;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}
	
	

}
