package com.nithin.API_Contract_Monitoring_Platform.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.nithin.API_Contract_Monitoring_Platform.DTO.RegisterAPIContractDto;
import com.nithin.API_Contract_Monitoring_Platform.DTO.ResponseAPIContractDto;
import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.OpenAPIFetcher;
import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.OpenAPINormalizer;
import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.SpecHashGenerator;
import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection.DetectChanges;
import com.nithin.API_Contract_Monitoring_Platform.Repository.APIChangeLogRepo;
import com.nithin.API_Contract_Monitoring_Platform.Repository.APIRepository;
import com.nithin.API_Contract_Monitoring_Platform.Repository.APISpecRepository;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChangeLog;
import com.nithin.API_Contract_Monitoring_Platform.model.APISpecSnapshot;
import com.nithin.API_Contract_Monitoring_Platform.model.MonitoredAPI;

@Service
public class APIService {
	
	private APIRepository apiRepository;
	private APISpecRepository apiSpecRepository;
	private APIChangeLogRepo apiChangeLogRepository;
	@Autowired
	private OpenAPIFetcher fetcher;
	@Autowired
	private OpenAPINormalizer normalizer;
	@Autowired
	private SpecHashGenerator hashGenerator;
	@Autowired
	private DetectChanges detectChanges;
	
	public APIService(APIRepository apiRepository,
			APISpecRepository apiSpecRepository,
			APIChangeLogRepo apiChangeLogRepository
			) {
		this.apiRepository=apiRepository;
		this.apiChangeLogRepository = apiChangeLogRepository;
		this.apiSpecRepository= apiSpecRepository;
	}
	
	
	String newJson = null;
	String newNormalizedJson = null;
	String newJsonHash = null;

	public ResponseAPIContractDto save(RegisterAPIContractDto registerContract) {
		MonitoredAPI api = new MonitoredAPI();
		api.setApiName(registerContract.getApiName());
		api.setCheckIntervalMinutes(registerContract.getIntervalMinutes());
		api.setSpecUrl(registerContract.getUrl());
		apiRepository.save(api);
		ResponseAPIContractDto response = new ResponseAPIContractDto();
		response.setName(api.getApiName());
		response.setTime(api.getCheckIntervalMinutes());
		response.setId(api.getId());
		response.setMessage("API Contract Monitoring has"
				+ " been intialized for the api "+ response.getName()+" "
						+ "with the Id "+response.getId()+ " will be monitored for"
								+ " every "+response.getTime()+" minutes");
		return response;
		
		
	}

	public List<MonitoredAPI> getMonitoredAPI() {
		return apiRepository.findByEnabledTrue();
	}

	public boolean isEligible(MonitoredAPI api) {
		if(api.getLastCheckedAt()==null)return true;
		else if(api.getLastCheckedAt()
				.plusMinutes(api.getCheckIntervalMinutes())
				.isBefore(LocalDateTime.now().plusSeconds(1))) 
			     return true;
		else return false;
	}

		public Optional<APISpecSnapshot> getLastSnapShot(MonitoredAPI api) {
			Optional<APISpecSnapshot> apiSpec =  
					apiSpecRepository.findTopByApiOrderByLastCreatedAtDesc(api);
			return apiSpec;
		}

		
		public boolean isChanged(MonitoredAPI api,APISpecSnapshot oldSpec) {
			newJson = fetcher.fetch(api.getSpecUrl());
			newNormalizedJson = normalizer.normalize(newJson);
			newJsonHash = hashGenerator.generateHash(newNormalizedJson);
			if(newJsonHash.equals(oldSpec.getSpecHash())) {
				return false;
			}
			return true;		
				}

		public List<APIChange> detectChanges(MonitoredAPI api, APISpecSnapshot apiSpec) {
			List<APIChange> changes = detectChanges.detectChanges( apiSpec.getSpecJson(),newNormalizedJson);
			return changes;
		}

		public void saveChanges(List<APIChange> changes,MonitoredAPI api,APISpecSnapshot apiSpec) {
			APISpecSnapshot newSnapshot = new APISpecSnapshot();
			newSnapshot.setApi(api);
			newSnapshot.setSpecHash(newJsonHash);
			newSnapshot.setSpecJson(newNormalizedJson);
		    apiSpecRepository.save(newSnapshot);
			for(APIChange change : changes) {
				APIChangeLog changelog = new APIChangeLog();
				changelog.setApi(api);
				changelog.setChangeSummary(change.getSummary());
				changelog.setChangeType(change.getType());
				changelog.setNewSnapshot(newSnapshot);
				changelog.setOldSnapshot(apiSpec);
				apiChangeLogRepository.save(changelog);
			}
			
			
		}

		public void saveSnapShot(MonitoredAPI api) {
			System.out.println("insise savesnapshot");
			APISpecSnapshot newSnapshot = new APISpecSnapshot();
			System.out.println(api.getSpecUrl());
			String Json = fetcher.fetch(api.getSpecUrl());
			String normalizedJson = normalizer.normalize(Json);
			String jsonHash = hashGenerator.generateHash(normalizedJson);
			newSnapshot.setApi(api);
			newSnapshot.setSpecHash(jsonHash);
			newSnapshot.setSpecJson(normalizedJson);
			apiSpecRepository.save(newSnapshot);
			
		}
		
		
		
		
		
		
		}
