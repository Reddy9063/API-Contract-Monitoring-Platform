package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;

@Component
public class HelperMethods {

	public Set<String> toSet(Iterator<String> it) {
		Set<String> set = new HashSet<>();
		it.forEachRemaining(set::add);
		return set;
	}

	public Map<String, JsonNode> collectEffectiveParams(JsonNode pathNode, JsonNode methodNode) {
		Map<String, JsonNode> params = new HashMap<>();

		// Path-level parameters
		JsonNode pathParams = pathNode.path("parameters");
		if (pathParams.isArray()) {
			for (JsonNode param : pathParams) {
				String name = param.path("name").asText(null);
				String in = param.path("in").asText(null);
				if (name != null && in != null) {
					params.put(in + ":" + name, param);
				}
			}
		}

		// Method-level parameters override path-level
		JsonNode methodParams = methodNode.path("parameters");
		if (methodParams.isArray()) {
			for (JsonNode param : methodParams) {
				String name = param.path("name").asText(null);
				String in = param.path("in").asText(null);
				if (name != null && in != null) {
					params.put(in + ":" + name, param);
				}
			}
		}

		return params;
	}

	public boolean isRequiredParam(JsonNode param) {
		String in = param.path("in").asText();
		if ("path".equals(in)) {
			return true;
		}
		return param.path("required").asBoolean(false);
	}

	public boolean isRequestBodyRequired(JsonNode methodNode) {
		return methodNode.path("requestBody").path("required").asBoolean(false);
	}

	public Set<String> getContentTypes(JsonNode methodNode) {
		Set<String> types = new HashSet<>();
		JsonNode content = methodNode.path("requestBody").path("content");
		if (content.isObject()) {
			content.fieldNames().forEachRemaining(types::add);
		}
		return types;
	}

	public Set<String> getResponseCodes(JsonNode methodNode) {
		Set<String> codes = new HashSet<>();
		JsonNode responses = methodNode.path("responses");
		if (responses.isObject()) {
			responses.fieldNames().forEachRemaining(codes::add);
		}
		return codes;
	}

}
