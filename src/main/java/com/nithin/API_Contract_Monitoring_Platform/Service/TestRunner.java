//package com.nithin.API_Contract_Monitoring_Platform.Service;
//import java.util.List;
//import org.springframework.boot.CommandLineRunner;
//import org.springframework.stereotype.Component;
//
//import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.OpenAPIFetcher;
//import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.OpenAPINormalizer;
//import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.SpecHashGenerator;
//import com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection.DetectChanges;
//import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;
//
//@Component
//public class TestRunner implements CommandLineRunner {
//	
//	private final OpenAPIFetcher fetcher;
//	private final SpecHashGenerator hashGenerator;
//	private final OpenAPINormalizer normalizer;
//	private final DetectChanges detectChanges;
//	public TestRunner(OpenAPIFetcher fetcher,
//			OpenAPINormalizer normalizer,
//			SpecHashGenerator hashGenerator,
//			DetectChanges detectChanges
//			) { 
//				this.fetcher = fetcher; 
//				this.hashGenerator=hashGenerator;
//				this.normalizer = normalizer;
//				this.detectChanges = detectChanges;
//		} 
//
//    @Override
//    public void run(String... args) {
//    	
//    	
////    	String oldNormalized = normalizer.normalize(oldSpec);
////    	String newNormalized = normalizer.normalize(newSpec);
////
////    	// Use the NORMALIZED versions for comparison
////    	List<APIChange> changes = detectChanges.detectChanges(oldNormalized, newNormalized);
////
////    	System.out.println("Detected " + changes.size() + " changes:");
////    	for (APIChange change : changes) {
////    	    System.out.println(change.getSummary()+" "+change.getType());
////    	}
//    	
//    	
//    	
//    }}