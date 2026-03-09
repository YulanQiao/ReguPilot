import json
import boto3
import logging
import os
import re

# --- Initialization ---
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# We move the client initialization inside the handler for flexibility in local testing

# --- Helper Functions ---
def extract_json_from_string(text):
    """Extract a JSON object from a string that may contain other text."""
    match = re.search(r'```json\s*(\{.*?\})\s*```', text, re.DOTALL)
    if match: return match.group(1)
    try:
        start_index = text.index('{')
        end_index = text.rindex('}') + 1
        json_str = text[start_index:end_index]
        json.loads(json_str) # Validate if it's valid JSON
        return json_str
    except (ValueError, json.JSONDecodeError): return None

# --- Lambda Main Handler ---
def lambda_handler(event, context):
    """
    Agent 3: Policy Match.
    Use Bedrock Knowledge Base 'Retrieve' API to get relevant regulations.
    """
    logger.info(f"Policy Match received event: {json.dumps(event)}")

    # --- Get all config from event ---
    KNOWLEDGE_BASE_ID = event.get('knowledge_base_id_override') or os.environ.get('KNOWLEDGE_BASE_ID')
    REGION = event.get('region_override') or os.environ.get("AWS_REGION", "us-east-2")

    if not KNOWLEDGE_BASE_ID:
        logger.error("Knowledge Base ID not set.")
        return {'error': 'Lambda configuration error: Missing Knowledge Base ID.'}

    try:
        # --- Final and clear solution ---
        # 1. Create a Session object with the configured region
        session = boto3.Session(region_name=REGION)
        
        # 2. Explicitly get credentials from the Session
        credentials = session.get_credentials().get_frozen_credentials()
        
        # 3. Inject credentials and region directly into the client constructor
        bedrock_agent_runtime = boto3.client(
            'bedrock-agent-runtime',
            region_name='us-east-2'
        )
        bedrock_runtime = boto3.client(
            service_name='bedrock-runtime',
            region_name=REGION,
            aws_access_key_id=credentials.access_key,
            aws_secret_access_key=credentials.secret_key,
            aws_session_token=credentials.token
        )
        
    except Exception as e:
        logger.error(f"Boto3 client initialization failed: {e}")
        return {'error': 'Boto3 client initialization failed.'}

    original_input = event.get('original_input', {})
    prompt_text = original_input.get('promptText', '')
    extracted_file_text = original_input.get('extractedFileText', '')
    full_project_text = f"{prompt_text}\n{extracted_file_text}"

    # 截断文本，防止超过AWS Bedrock限制
    MAX_LENGTH = 20000
    if len(full_project_text) > MAX_LENGTH:
        logger.warning(f"retrievalQuery.text too long ({len(full_project_text)}), truncating to {MAX_LENGTH} chars.")
        full_project_text = full_project_text[:MAX_LENGTH]

    try:
        # 1. Call 'Retrieve' API to get information from the knowledge base
        logger.info(f"Retrieving information from knowledge base {KNOWLEDGE_BASE_ID} (region: {REGION})...")
        print(f"Full project text for retrieval: {full_project_text[:500]}...")  # Only print first 500 chars to avoid long logs
        print("before response")
        response = bedrock_agent_runtime.retrieve(
            knowledgeBaseId=KNOWLEDGE_BASE_ID,
            retrievalQuery={'text': full_project_text},
        )
        print("here we have the response")  # Print full response for debugging
        if not response.get('retrievalResults'):
            logger.warning("No relevant regulations found in the knowledge base.")
            return {'error': 'No relevant regulations found in the knowledge base.'}
        retrieved_chunks = [item['content']['text'] for item in response['retrievalResults']]
        retrieved_context = "\n\n".join(retrieved_chunks)
        logger.info(f"Successfully retrieved context: {retrieved_context[:500]}...")

        # 2. Build RAG Prompt (unchanged)
        prompt = f"""Human: Your task is to act as a professional AI compliance analyst. Based on the following 'Relevant Regulations', analyze the given 'AI Project Description' and determine which regulations the project specifically violates or needs to comply with.

        Relevant Regulations:
        <retrieved_regulations>
        {retrieved_context}
        </retrieved_regulations>

        AI Project Description:
        <project_description>
        {full_project_text}
        </project_description>

        Please strictly follow the JSON format below in your answer:
        ```json
        {{
          "applicable_regulations": [
            {{
              "regulation_name": "<Regulation Name>",
              "status": "<Violated/Possibly Violated>",
              "reason": "<Explain why applicable>",
              "supporting_clause": "<Cited Clause>"
            }}
          ]
        }}
        ```
        Assistant:"""

        # 3. Call Bedrock LLM for final analysis (unchanged)
        model_id = 'arn:aws:bedrock:us-east-2:569187741958:inference-profile/us.anthropic.claude-3-haiku-20240307-v1:0'
        body = json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 2048,
            "messages": [{"role": "user", "content": [{"type": "text", "text": prompt}]}]
        })
        
        response_llm = bedrock_runtime.invoke_model(body=body, modelId=model_id)
        response_body = json.loads(response_llm.get('body').read())
        llm_output_text = response_body['content'][0]['text']
        
        json_str = extract_json_from_string(llm_output_text)
        analysis_result = json.loads(json_str) if json_str else {}
        
        final_output = {"policy_analysis": analysis_result, "prompt_guard_analysis": event}
        return final_output

    except Exception as e:
        logger.error(f"Error occurred in Policy Match Agent: {e}")
        return {'error': 'Policy Match Agent failed.', 'error_details': str(e)}
