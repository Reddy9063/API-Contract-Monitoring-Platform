package com.nithin.API_Contract_Monitoring_Platform.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nithin.API_Contract_Monitoring_Platform.model.APISpecSnapshot;
import com.nithin.API_Contract_Monitoring_Platform.model.MonitoredAPI;

@Repository
public interface APISpecRepository extends JpaRepository<APISpecSnapshot,Integer> {
	
		Optional<APISpecSnapshot> findTopByApiOrderByLastCreatedAtDesc(MonitoredAPI api);
}
