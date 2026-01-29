package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;
@Component
public class DetectChanges {

	private final ObjectMapper mapper = new ObjectMapper();

	private ComponentSchemaChanges componentSchemChanges;
	private PathChanges pathChanges;

	// Constructor Injections
	public DetectChanges(PathChanges pathChanges, ComponentSchemaChanges componentSchemChanges) {
		this.componentSchemChanges = componentSchemChanges;
		this.pathChanges = pathChanges;
	}

	public List<APIChange> detectChanges(String oldSpec, String newSpec) {
		List<APIChange> changes = new ArrayList<>();
		try {
			JsonNode oldRoot = mapper.readTree(oldSpec);
			JsonNode newRoot = mapper.readTree(newSpec);

			// 1. Compare Paths (Endpoints, Methods, Params)
			pathChanges.detectPathChanges(oldRoot.path("paths"), newRoot.path("paths"), changes);

			// 2. Compare Global Components (DTOs/Schemas)
			// This catches changes inside classes even if the endpoint looks the same
			componentSchemChanges.detectComponentSchemaChanges(oldRoot.path("components").path("schemas"),
					newRoot.path("components").path("schemas"), changes);

		} catch (Exception e) {
			throw new RuntimeException("Failed to detect OpenAPI changes", e);
		}
		return changes;
	}

}
