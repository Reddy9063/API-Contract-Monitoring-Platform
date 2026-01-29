package com.nithin.API_Contract_Monitoring_Platform.Controller;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nithin.API_Contract_Monitoring_Platform.DTO.RegisterAPIContractDto;
import com.nithin.API_Contract_Monitoring_Platform.DTO.ResponseAPIContractDto;
import com.nithin.API_Contract_Monitoring_Platform.Service.APIService;

@RestController
@RequestMapping("/api_contract_monitoring")
public class APIController {
	
	
	private APIService apiService;
	
	public  APIController(APIService apiService) {
		this.apiService=apiService;
	}
	
	
	@PostMapping("/register")
	public ResponseEntity<ResponseAPIContractDto> regsiter(@RequestBody RegisterAPIContractDto registerContract){
	ResponseAPIContractDto reponse = apiService.save(registerContract);
	return new ResponseEntity<ResponseAPIContractDto>(reponse,HttpStatus.OK);
		
	}
	

}
