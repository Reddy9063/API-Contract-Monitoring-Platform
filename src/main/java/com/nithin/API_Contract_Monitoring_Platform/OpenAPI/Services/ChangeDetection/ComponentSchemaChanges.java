package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services.ChangeDetection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.databind.JsonNode;
import com.nithin.API_Contract_Monitoring_Platform.Enums.ChangeType;
import com.nithin.API_Contract_Monitoring_Platform.model.APIChange;

@Component
public class ComponentSchemaChanges {

    public void detectComponentSchemaChanges(
            JsonNode oldSchemas,
            JsonNode newSchemas,
            List<APIChange> changes) {

        // 1. Check for completely removed schemas (BREAKING)
        oldSchemas.fieldNames().forEachRemaining(schemaName -> {
            if (!newSchemas.has(schemaName)) {
                changes.add(new APIChange(
                    ChangeType.BREAKING,
                    "Deleted Schema DTO: " + schemaName
                ));
            }
        });

        // 2. Check for added schemas (NON_BREAKING)
        newSchemas.fieldNames().forEachRemaining(schemaName -> {
            if (!oldSchemas.has(schemaName)) {
                changes.add(new APIChange(
                    ChangeType.NON_BREAKING,
                    "Added Schema DTO: " + schemaName
                ));
            }
        });

        // 3. Compare properties inside schemas that exist in both
        oldSchemas.fieldNames().forEachRemaining(schemaName -> {
            if (newSchemas.has(schemaName)) {
                JsonNode oldProperties = oldSchemas.get(schemaName).path("properties");
                JsonNode newProperties = newSchemas.get(schemaName).path("properties");

                // Skip if no properties section exists
                if (!oldProperties.isObject() || !newProperties.isObject()) {
                    return;
                }

                // A. Check for DELETED fields (BREAKING)
                oldProperties.fieldNames().forEachRemaining(field -> {
                    if (!newProperties.has(field)) {
                        changes.add(new APIChange(
                            ChangeType.BREAKING,
                            "Deleted field '" + field + "' in DTO " + schemaName
                        ));
                    }
                });

                // B. Check for ADDED fields (NON_BREAKING)
                newProperties.fieldNames().forEachRemaining(field -> {
                    if (!oldProperties.has(field)) {
                        changes.add(new APIChange(
                            ChangeType.NON_BREAKING,
                            "Added field '" + field + "' in DTO " + schemaName
                        ));
                    }
                });

                // C. For fields that exist in both → deeper checks
                oldProperties.fieldNames().forEachRemaining(field -> {
                    if (newProperties.has(field)) {
                        JsonNode oldProp = oldProperties.get(field);
                        JsonNode newProp = newProperties.get(field);

                        // C1. Type change (BREAKING)
                        String oldType = oldProp.path("type").asText(null);
                        String newType = newProp.path("type").asText(null);
                        if (oldType != null && newType != null && !oldType.equals(newType)) {
                            changes.add(new APIChange(
                                ChangeType.BREAKING,
                                "Type changed for field '" + field + "' in DTO " + schemaName +
                                " (" + oldType + " → " + newType + ")"
                            ));
                        }

                        // C2. Became required (BREAKING)
                        boolean wasRequired = isFieldRequired(schemaName, field, oldSchemas);
                        boolean isRequired   = isFieldRequired(schemaName, field, newSchemas);

                        if (!wasRequired && isRequired) {
                            changes.add(new APIChange(
                                ChangeType.BREAKING,
                                "Field '" + field + "' is now REQUIRED in DTO " + schemaName
                            ));
                        }

                        // C3. Enum narrowing / value removal (BREAKING)
                        JsonNode oldEnum = oldProp.path("enum");
                        JsonNode newEnum = newProp.path("enum");

                        if (oldEnum.isArray() && newEnum.isArray()) {
                            Set<String> newEnumValues = new HashSet<>();
                            newEnum.forEach(v -> newEnumValues.add(v.asText(null)));

                            boolean narrowed = false;
                            for (JsonNode val : oldEnum) {
                                String value = val.asText(null);
                                if (value != null && !newEnumValues.contains(value)) {
                                    narrowed = true;
                                    break;
                                }
                            }

                            if (narrowed) {
                                changes.add(new APIChange(
                                    ChangeType.BREAKING,
                                    "Enum values removed (narrowed) for field '" + field +
                                    "' in DTO " + schemaName
                                ));
                            }
                        }
                    }
                });
            }
        });
    }

    /**
     * Checks if a field is listed in the "required" array of its schema
     */
    private boolean isFieldRequired(String schemaName, String fieldName, JsonNode allSchemas) {
        JsonNode schemaNode = allSchemas.path(schemaName);
        JsonNode requiredNode = schemaNode.path("required");

        if (requiredNode.isArray()) {
            for (JsonNode req : requiredNode) {
                if (fieldName.equals(req.asText(null))) {
                    return true;
                }
            }
        }
        return false;
    }
}