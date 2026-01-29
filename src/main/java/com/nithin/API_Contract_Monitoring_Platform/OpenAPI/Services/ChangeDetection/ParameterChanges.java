package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class ParameterChanges {

	private HelperMethods helper;

	public ParameterChanges(HelperMethods helper) {
		this.helper = helper;
	}

	public void detectParameterChanges(String path, String method, Map<String, JsonNode> oldParams,
			Map<String, JsonNode> newParams, List<APIChange> changes) {
		// Removed + required change
		for (String key : oldParams.keySet()) {
			if (!newParams.containsKey(key)) {
				boolean required = helper.isRequiredParam(oldParams.get(key));
				changes.add(new APIChange(required ? ChangeType.BREAKING : ChangeType.NON_BREAKING,
						"Removed " + (required ? "required" : "optional") + " parameter '" + key + "'"));
			} else {
				JsonNode oldParam = oldParams.get(key);
				JsonNode newParam = newParams.get(key);

				boolean wasReq = helper.isRequiredParam(oldParam);
				boolean isReq = helper.isRequiredParam(newParam);

				if (!wasReq && isReq) {
					changes.add(new APIChange(ChangeType.BREAKING,
							"Parameter '" + key + "' on " + path + " is now REQUIRED"));
				}

				// NEW: schema/type change detection
				if (hasParamSchemaChanged(oldParam, newParam)) {
					changes.add(new APIChange(ChangeType.BREAKING,
							"Parameter type/schema changed for '" + key + "' on " + path));
				}
			}
		}

		// Added parameters
		for (String key : newParams.keySet()) {
			if (!oldParams.containsKey(key)) {
				boolean required = helper.isRequiredParam(newParams.get(key));
				changes.add(new APIChange(required ? ChangeType.BREAKING : ChangeType.NON_BREAKING,
						"Added " + (required ? "required" : "optional") + " parameter '" + key + "'"));
			}
		}
	}

	private boolean hasParamSchemaChanged(JsonNode oldParam, JsonNode newParam) {
		JsonNode oldSchema = oldParam.path("schema");
		JsonNode newSchema = newParam.path("schema");

		// If one has schema and the other doesn't → breaking
		if (oldSchema.isMissingNode() ^ newSchema.isMissingNode()) {
			return true;
		}

		// Compare type
		String oldType = oldSchema.path("type").asText(null);
		String newType = newSchema.path("type").asText(null);
		if (!Objects.equals(oldType, newType)) {
			return true;
		}

		// Compare format (optional but important)
		String oldFormat = oldSchema.path("format").asText(null);
		String newFormat = newSchema.path("format").asText(null);
		if (!Objects.equals(oldFormat, newFormat)) {
			return true;
		}

		// Enum narrowing (removal of values)
		JsonNode oldEnum = oldSchema.path("enum");
		JsonNode newEnum = newSchema.path("enum");
		if (oldEnum.isArray() && newEnum.isArray()) {
			for (JsonNode val : oldEnum) {
				if (!newEnum.toString().contains(val.toString())) {
					return true;
				}
			}
		}

		return false;
	}

}
