package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class ResponseBodyChanges {

	private HelperMethods helper;

	public ResponseBodyChanges(HelperMethods helper) {
		this.helper = helper;
	}

	public void detectResponseChanges(String path, String method, JsonNode oldMethod, JsonNode newMethod,
			List<APIChange> changes) {
		JsonNode oldResp = oldMethod.path("responses");
		JsonNode newResp = newMethod.path("responses");

		// 1️⃣ Status code removals (BREAKING)
		Set<String> oldCodes = helper.getResponseCodes(oldMethod);
		Set<String> newCodes = helper.getResponseCodes(newMethod);

		for (String code : oldCodes) {
			if (!newCodes.contains(code)) {
				changes.add(new APIChange(ChangeType.BREAKING,
						"Response status code removed: " + code + " for " + method.toUpperCase() + " " + path));
			}
		}

		// 2️⃣ Schema comparison for common status codes
		for (String code : oldCodes) {
			if (newCodes.contains(code)) {
				JsonNode oldSchema = oldResp.path(code).path("content").path("application/json").path("schema");

				JsonNode newSchema = newResp.path(code).path("content").path("application/json").path("schema");

				if (!oldSchema.isMissingNode() && !newSchema.isMissingNode() && !oldSchema.equals(newSchema)) {

					changes.add(new APIChange(ChangeType.BREAKING,
							"Response schema changed for status " + code + " on " + method.toUpperCase() + " " + path));
				}
			}
		}
	}

}
