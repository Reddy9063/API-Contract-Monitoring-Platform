package com.nithin.API_Contract_Monitoring_Platform.OpenAPI.Services;
import java.util.Set;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Component
public class OpenAPINormalizer {
	
	private final ObjectMapper mapper = new ObjectMapper();
	
	private static final Set<String> IGNORED_KEYS = Set.of(
			 "description",
		        "summary",
		        "title",
		        "example",
		        "examples",
		        "externalDocs",
		        "contact",
		        "license",
		        "termsOfService",
		        "tags"
			);
	
	public String normalize(String rawOpenApiJson) {
		try {
			JsonNode root = mapper.readTree(rawOpenApiJson);
			JsonNode cleaned = cleanNode(root);
			
			
			ObjectMapper canonicalMapper = JsonMapper.builder()
							               .configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS,true)
										   .build();
					return canonicalMapper.writeValueAsString(cleaned);
		}
		catch(Exception e) {
			throw new RuntimeException("Failed to normalize OpenAPI spec ," + e);
		}
	}
	
	
	private JsonNode cleanNode(JsonNode node) {

        if (node.isObject()) {
            ObjectNode cleanedObject = mapper.createObjectNode();

            node.fieldNames().forEachRemaining(fieldName -> {
                if (!IGNORED_KEYS.contains(fieldName)) {
                    cleanedObject.set(fieldName, cleanNode(node.get(fieldName)));
                }
            });

            return cleanedObject;
        }

        if (node.isArray()) {
            ArrayNode cleanedArray = mapper.createArrayNode();
            for (JsonNode element : node) {
                cleanedArray.add(cleanNode(element));
            }
            return cleanedArray;
        }

        return node;
    }
	}
			

