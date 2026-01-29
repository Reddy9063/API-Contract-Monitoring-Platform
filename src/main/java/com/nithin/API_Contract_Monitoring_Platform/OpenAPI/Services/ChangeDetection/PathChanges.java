package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class PathChanges {

	private HelperMethods helper;

	private MethodChanges methodChanges;

	public PathChanges(HelperMethods helper, MethodChanges methodChanges) {
		this.methodChanges = methodChanges;
		this.helper = helper;
	}

	public void detectPathChanges(JsonNode oldPaths, JsonNode newPaths, List<APIChange> changes) {

		Set<String> oldPathSet = helper.toSet(oldPaths.fieldNames());
		Set<String> newPathSet = helper.toSet(newPaths.fieldNames());

		for (String path : oldPathSet) {
			if (!newPathSet.contains(path)) {
				changes.add(new APIChange(ChangeType.BREAKING, "Removed endpoint: " + path));
			}
		}

		for (String path : newPathSet) {
			if (!oldPathSet.contains(path)) {
				changes.add(new APIChange(ChangeType.NON_BREAKING, "Added endpoint: " + path));
			} else {
				methodChanges.detectMethodChanges(path, oldPaths.get(path), newPaths.get(path), changes);
			}
		}

	}
}
