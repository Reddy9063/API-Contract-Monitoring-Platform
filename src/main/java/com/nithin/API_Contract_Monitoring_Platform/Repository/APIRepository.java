package com.nithin.API_Contract_Monitoring_Platform.Repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nithin.API_Contract_Monitoring_Platform.model.MonitoredAPI;

@Repository
public interface APIRepository extends JpaRepository<MonitoredAPI,Integer>{
	
	List<MonitoredAPI> findByEnabledTrue();
}
