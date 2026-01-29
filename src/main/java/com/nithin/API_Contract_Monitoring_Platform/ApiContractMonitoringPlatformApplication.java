package com.nithin.API_Contract_Monitoring_Platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ApiContractMonitoringPlatformApplication {

	public static void main(String[] args) {
		SpringApplication.run(ApiContractMonitoringPlatformApplication.class, args);
	}

}
