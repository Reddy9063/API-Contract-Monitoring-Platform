package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class MethodChanges {

	private HelperMethods helper;
	private ParameterChanges parameterChanges;
	private RequestBodyChanges requestBodyChanges;
	private ResponseBodyChanges responseBodyChanges;

	public MethodChanges(HelperMethods helper,
			ParameterChanges parameterChanges,
			RequestBodyChanges requestBodyChanges,
			ResponseBodyChanges responseBodyChanges
			) {
		this.helper = helper;
		this.requestBodyChanges = requestBodyChanges;
		this.parameterChanges = parameterChanges;
		this.responseBodyChanges= responseBodyChanges;
	}

	public void detectMethodChanges(String path, JsonNode oldPathNode, JsonNode newPathNode, List<APIChange> changes) {
		Set<String> oldMethods = helper.toSet(oldPathNode.fieldNames());
		Set<String> newMethods = helper.toSet(newPathNode.fieldNames());

		for (String method : oldMethods) {
			if (!newMethods.contains(method)) {
				changes.add(new APIChange(ChangeType.BREAKING,
						"Removed HTTP method " + method.toUpperCase() + " on " + path));
			}
		}

		for (String method : newMethods) {
			if (oldMethods.contains(method)) {
				JsonNode oldMethod = oldPathNode.get(method);
				JsonNode newMethod = newPathNode.get(method);

				Map<String, JsonNode> oldParams = helper.collectEffectiveParams(oldPathNode, oldMethod);
				Map<String, JsonNode> newParams = helper.collectEffectiveParams(newPathNode, newMethod);

				parameterChanges.detectParameterChanges(path, method, oldParams, newParams, changes);
				requestBodyChanges.detectRequestBodyChange(path, method, oldMethod, newMethod, changes);
				responseBodyChanges.detectResponseChanges(path, method, oldMethod, newMethod, changes);
			} else {
				changes.add(new APIChange(ChangeType.NON_BREAKING,
						"Added HTTP method " + method.toUpperCase() + " on " + path));
			}
		}
	}

}
