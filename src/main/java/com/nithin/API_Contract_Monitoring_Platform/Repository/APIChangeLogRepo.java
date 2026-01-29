package com.nithin.API_Contract_Monitoring_Platform.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nithin.API_Contract_Monitoring_Platform.model.APIChangeLog;
@Repository
public interface APIChangeLogRepo extends JpaRepository<APIChangeLog,Integer> {

}
