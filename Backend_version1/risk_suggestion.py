import json
import boto3
import logging
import os
import re
from datetime import datetime, timezone

# --- Initialization ---
logger = logging.getLogger()
logger.setLevel(logging.INFO)

try:
    bedrock_runtime = boto3.client(service_name='bedrock-runtime')
except Exception as e:
    logger.warning(f"Boto3 client initialization may fail (normal in local run): {e}")
    bedrock_runtime = None

# --- Helper Functions ---
def extract_json_from_string(text):
    """Extract a JSON object from a string that may contain other text."""
    match = re.search(r'```json\s*(\{.*?\})\s*```', text, re.DOTALL)
    if match:
        try:
            return match.group(1)
        except Exception:
            pass
    try:
        start_index = text.index('{')
        end_index = text.rindex('}') + 1
        json_str = text[start_index:end_index]
        json.loads(json_str)
        return json_str
    except (ValueError, json.JSONDecodeError):
        # 尝试自动补全缺失的结尾
        fixed = text.strip()
        # 尝试补全缺失的 ] 和 }
        if fixed.count('{') > fixed.count('}'):
            fixed += '}'
        if fixed.count('[') > fixed.count(']'):
            fixed += ']'
        try:
            start_index = fixed.index('{')
            end_index = fixed.rindex('}') + 1
            json_str = fixed[start_index:end_index]
            json.loads(json_str)
            logger.warning("Auto-fixed LLM output for missing brackets.")
            return json_str
        except Exception:
            logger.error("Could not find valid JSON object in string. LLM Output: %s", text)
            return None

# --- Lambda Main Handler ---
def lambda_handler(event, context):
    """
    Agent 4: Security & Privacy Risk.
    Integrate outputs from Prompt Guard and Policy Match, generate a structured compliance risk analysis report.
    """
    logger.info(f"Agent 4 received event: {json.dumps(event)}")
    prompt_guard = event.get('prompt_guard', {})
    policy_match = event.get('policy_match', {})

    # Compose the prompt for the LLM
    prompt = f'''
You are an AI compliance risk analyst. Based on the following information, generate a structured compliance risk analysis report in the specified JSON format. All output must be in English. Do not include any explanation or extra information outside of the required JSON structure.

Input Information:
- Prompt Guard Output: {json.dumps(prompt_guard, ensure_ascii=False)}
- Policy Match Output: {json.dumps(policy_match, ensure_ascii=False)}

Your task:
Based on the provided information, generate a structured compliance risk analysis report.

Output format:
{{
  "overallSummary": "<A concise risk summary in English, including whether the project can be deployed, the main reasons for potential risks, and an overall risk level assessment>",
  "riskScores": {{
    "data": <Integer between 0-100 representing the risk level of data compliance>,
    "content": <Integer between 0-100 representing the risk level of model output content>,
    "regulatory": <Integer between 0-100 representing the legal/regulatory pressure and trigger risk>,
    "privacy_security": <Integer between 0-100 representing the adequacy of privacy and security mechanisms>
  }},
  "regulatoryFlags": [
    {{
      "law": "<Name of the regulation, e.g., GDPR or EU AI Act>",
      "article": "<Specific clause, e.g., Article 9 or Annex III>",
      "triggered": true,
      "notes": "<Explanation of why the clause is triggered and what mechanisms are currently missing or insufficient>"
    }}
  ],
  "legalReferences": [
    {{
      "law": "<Name of the regulation>",
      "article": "<Clause number>"
    }}
  ],
  "recommendedActions": [
    {{
      "text": "<A specific and actionable compliance recommendation, e.g., 'Implement Output Guard Agent to restrict medical advice generation'>",
      "priority": "High"
    }},
    {{
      "text": "<Another actionable recommendation>",
      "priority": "Medium"
    }}
  ]
}}

Notes:
- All risk scores must be integers between 0 and 100. Higher values indicate higher risk.
- All output must be written in English.
- Provide no more than 5 recommendedActions, each of which must be specific and actionable.
- Do not include any explanation or extra information outside of the required JSON structure.
'''

    if not bedrock_runtime:
        logger.error("Bedrock client not initialized, cannot call.")
        return {'error': 'Bedrock client not initialized.'}

    model_id = 'arn:aws:bedrock:us-east-2:569187741958:inference-profile/us.anthropic.claude-3-haiku-20240307-v1:0'
    body = json.dumps({
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 2048,
        "messages": [{"role": "user", "content": [{"type": "text", "text": prompt}]}]
    })

    try:
        logger.info("Calling Bedrock to generate final report...")
        response = bedrock_runtime.invoke_model(body=body, modelId=model_id)
        response_body = json.loads(response.get('body').read())
        llm_output_text = response_body['content'][0]['text']
        logger.info(f"LLM Output: {llm_output_text}")

        json_str = extract_json_from_string(llm_output_text)
        if not json_str:
            raise ValueError("Could not extract valid JSON from LLM output.")
        final_report = json.loads(json_str)
        return final_report

    except Exception as e:
        logger.error(f"Error occurred during Risk & Suggestion Agent processing: {e}")
        return {'error': 'Risk & Suggestion Agent failed.', 'error_details': str(e)}
