package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class RequestBodyChanges {

	private HelperMethods helper;

	public RequestBodyChanges(HelperMethods helper) {
		this.helper = helper;
	}

	public void detectRequestBodyChange(String path, String method, JsonNode oldMethod, JsonNode newMethod,
			List<APIChange> changes) {
		JsonNode oldRB = oldMethod.path("requestBody");
		JsonNode newRB = newMethod.path("requestBody");

		boolean oldExists = oldRB.isObject();
		boolean newExists = newRB.isObject();

		// 1️⃣ requestBody added / removed
		if (!oldExists && newExists) {
			boolean required = helper.isRequestBodyRequired(newMethod);
			changes.add(new APIChange(required ? ChangeType.BREAKING : ChangeType.NON_BREAKING,
					"Request body added for " + method.toUpperCase() + " " + path));
			return;
		}

		if (oldExists && !newExists) {
			changes.add(new APIChange(ChangeType.NON_BREAKING,
					"Request body removed for " + method.toUpperCase() + " " + path));
			return;
		}

		if (!oldExists && !newExists) {
			return; // nothing to compare
		}

		// 2️⃣ required flag change
		boolean oldReq = helper.isRequestBodyRequired(oldMethod);
		boolean newReq = helper.isRequestBodyRequired(newMethod);

		if (!oldReq && newReq) {
			changes.add(new APIChange(ChangeType.BREAKING,
					"Request body is now REQUIRED for " + method.toUpperCase() + " " + path));
		}

		// 3️⃣ content-type changes
		Set<String> oldTypes = helper.getContentTypes(oldMethod);
		Set<String> newTypes = helper.getContentTypes(newMethod);

		for (String type : oldTypes) {
			if (!newTypes.contains(type)) {
				changes.add(new APIChange(ChangeType.BREAKING,
						"Request body content-type removed: " + type + " for " + method.toUpperCase() + " " + path));
			}
		}

		// 4️⃣ schema change per content-type (minimal)
		for (String type : oldTypes) {
			if (newTypes.contains(type)) {
				JsonNode oldSchema = oldRB.path("content").path(type).path("schema");
				JsonNode newSchema = newRB.path("content").path(type).path("schema");

				if (!oldSchema.equals(newSchema)) {
					changes.add(new APIChange(ChangeType.BREAKING, "Request body schema changed for "
							+ method.toUpperCase() + " " + path + " (" + type + ")"));
				}
			}
		}
	}

}
