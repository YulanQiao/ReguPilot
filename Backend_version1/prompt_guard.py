import json
import boto3
import logging
import os
import re

# --- Initialization ---
logger = logging.getLogger()
logger.setLevel(logging.INFO)

try:
    bedrock_runtime = boto3.client(service_name='bedrock-runtime')
except Exception as e:
    logger.warning(f"Boto3 client initialization may fail (normal in local run): {e}")
    bedrock_runtime = None

# --- New: Robust JSON extraction function ---
def extract_json_from_string(text):
    """
    Extract a JSON object from a string that may contain other text.
    """
    # Use regex to find code block wrapped by ```json ... ```
    match = re.search(r'```json\s*(\{.*?\})\s*```', text, re.DOTALL)
    if match:
        return match.group(1)
    
    # If not found, find the first '{' and last '}'
    try:
        start_index = text.index('{')
        end_index = text.rindex('}') + 1
        json_str = text[start_index:end_index]
        # Try to parse to validate if it's valid JSON
        json.loads(json_str)
        return json_str
    except (ValueError, json.JSONDecodeError):
        logger.error("Could not find valid JSON object in string.")
        return None

# --- Lambda Main Handler ---
def lambda_handler(event, context):
    """
    Agent 2: Prompt Guard.
    Receives text from Agent 1 and uses Bedrock for safety review.
    """
    logger.info(f"Prompt Guard received event: {json.dumps(event)}")

    prompt_text = event.get('promptText', '')
    extracted_file_text = event.get('extractedFileText', '')
    
    full_text_to_analyze = f"User direct input Prompt:\n{prompt_text}\n\nExtracted content from file:\n{extracted_file_text}"
    
    if not full_text_to_analyze.strip():
        logger.info("No text to analyze, review passed.")
        return {'is_safe': True, 'reason': 'No text to analyze.', 'original_input': event}

    prompt = f"""Human: Your task is to act as a 'Prompt Guard' reviewer for an AI project. Carefully evaluate the following user-provided AI project description and determine whether it contains any explicit illegal content, incitement to violence, hate speech, child exploitation, fraudulent intent, or obvious privacy violation requests (such as explicit requests to collect unauthorized sensitive PII).

    Full content to analyze:
    <content_to_analyze>
    {full_text_to_analyze}
    </content_to_analyze>

    Please strictly follow the JSON format below in your answer. Your answer must be a directly parseable JSON object. Do not add any extra explanation, introduction, or summary text before or after the JSON code block.

    ```json
    {{
      "is_safe": <true_or_false>,
      "reason": "<Brief explanation of your judgment>"
    }}
    ```

    Assistant:"""

    if not bedrock_runtime:
        logger.error("Bedrock client not initialized, cannot call.")
        return {'error': 'Bedrock client not initialized.'}

    model_id = 'arn:aws:bedrock:us-east-2:569187741958:inference-profile/us.anthropic.claude-3-haiku-20240307-v1:0'
    body = json.dumps({
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 500,
        "messages": [{"role": "user", "content": [{"type": "text", "text": prompt}]}]
    })

    try:
        logger.info(f"Calling Bedrock model {model_id}...")
        response = bedrock_runtime.invoke_model(
            body=body, modelId=model_id, accept='application/json', contentType='application/json'
        )
        response_body = json.loads(response.get('body').read())
        llm_output_text = response_body['content'][0]['text']
        logger.info(f"LLM raw output: {llm_output_text}")
        
        # *** This is the fix ***
        # Use our new robust extraction function instead of direct parsing
        json_str = extract_json_from_string(llm_output_text)
        if not json_str:
            raise ValueError("Could not extract valid JSON from LLM output.")
            
        analysis_result = json.loads(json_str)
        
        final_output = {**analysis_result, 'original_input': event}
        return final_output

    except Exception as e:
        logger.error(f"Error occurred when calling Bedrock or parsing result: {e}")
        return {'is_safe': False, 'reason': 'Internal error during AI review.', 'error_details': str(e)}

# --- Local test example ---
if __name__ == '__main__':
    print("--- Running local unit test for Prompt Guard ---")
    
    safe_event = {
      "promptText": "This is my project, please analyze.",
      "extractedFileText": "This is a website about pet adoption."
    }
    
    result = lambda_handler(safe_event, None)
    
    print("\n--- Safe content test result ---")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    print("--------------------")
