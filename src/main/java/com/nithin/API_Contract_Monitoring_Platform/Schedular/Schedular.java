package com.nithin.API_Contract_Monitoring_Platform.Schedular;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.nithin.API_Contract_Monitoring_Platform.Service.APIService;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;
import com.nithin.API_Contract_Monitoring_Platform.model.APISpecSnapshot;
import com.nithin.API_Contract_Monitoring_Platform.model.MonitoredAPI;
@Component
public class Schedular {
	
	
	@Autowired
	private APIService apiService;
	
	@Scheduled(fixedDelay = 50000)
	private String schedular() {
		List<MonitoredAPI> apis = apiService.getMonitoredAPI();
		System.out.println("apis size "+apis.size());
		if(apis.size()==0) return "No API's to Minotor right now " ;
		for(MonitoredAPI api : apis) {
			System.out.println("retreived api ");
			if(apiService.isEligible(api)) {
				System.out.println("before snapshot api ");
				Optional<APISpecSnapshot> apiSpec = apiService.getLastSnapShot(api);
				System.out.println("after snapshot ");
				if(apiSpec.isEmpty()) {
					System.out.println("before saved snapshot function ");
					apiService.saveSnapShot(api);
					System.out.println("saved snapshot");
				}
				else {
					if(!apiService.isChanged(api,apiSpec.get())) {
						System.out.println("inside the change  not detected block");
						continue; 
					}
					else {
						//something Changed find the change 
						List<APIChange> changes = apiService.detectChanges(api,apiSpec.get());
						apiService.saveChanges(changes,api, apiSpec.get());
					}	
				}
			}
		}
		return "Schedular Completed one iteration";
		
	}

}
