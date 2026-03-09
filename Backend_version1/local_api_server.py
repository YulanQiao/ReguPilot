import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import werkzeug
import datetime

from file_intake import lambda_handler as agent1_file_intake
from prompt_guard import lambda_handler as agent2_prompt_guard
from policy_match import lambda_handler as agent3_policy_match
from risk_suggestion import lambda_handler as agent4_risk_suggestion

KNOWLEDGE_BASE_ID = "JGBU4VVIH7"
AWS_REGION = "us-east-2"

logging.basicConfig(level=logging.INFO, format='[%(asctime)s] %(levelname)s in %(module)s: %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'local_uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

def upload_file(file):
    # For now, save locally. For S3, replace this logic.
    filename = werkzeug.utils.secure_filename(file.filename)
    local_file_path = os.path.join(UPLOAD_FOLDER, filename)
    file.save(local_file_path)
    logger.info(f"[API] File saved to: {local_file_path}")
    return local_file_path

def make_response(success, data=None, error=None):
    resp = {"success": success}
    if success:
        resp["data"] = data
    else:
        resp["error"] = error or {"message": "Unknown error"}
    return jsonify(resp)

@app.route('/health', methods=['GET'])
def health_check():

    return jsonify({
        "status": "healthy",
        "timestamp": datetime.datetime.now().isoformat(),
        "service": "regupilot-backend"
    })

@app.route('/analyze', methods=['POST'])
def analyze_project():
    logger.info("--- Received analysis request from frontend ---")
    try:
        prompt_text = request.form.get('promptText', '')
        uploaded_file = request.files.get('file')
        local_file_path = None
        if uploaded_file:
            local_file_path = upload_file(uploaded_file)

        # 1. Agent 1: File Intake
        initial_event = {
            "promptText": prompt_text,
            "localFilePath": local_file_path
        }
        logger.info(f"[API] Constructed initial event: {json.dumps(initial_event, indent=2)}")
        agent1_output = agent1_file_intake(initial_event, None)
        if agent1_output.get('error'):
            raise Exception(f"Agent 1 failed: {agent1_output.get('error_details')}")

        # 2. Agent 2: Prompt Guard
        logger.info("[Step 2] Calling Agent 2: Prompt Guard...")
        agent2_output = agent2_prompt_guard(agent1_output, None)
        if agent2_output.get('error'):
            raise Exception(f"Agent 2 failed: {agent2_output.get('error_details')}")

        # 3. Agent 3: Policy Match
        logger.info("[Step 3] Calling Agent 3: Policy Match...")
        agent2_output['knowledge_base_id_override'] = KNOWLEDGE_BASE_ID
        agent2_output['region_override'] = AWS_REGION
        agent3_output = agent3_policy_match(agent2_output, None)
        if agent3_output.get('error'):
            raise Exception(f"Agent 3 failed: {agent3_output.get('error_details')}")

        # 4. Agent 4: Security & Privacy Risk (Final Report)
        logger.info("[Step 4] Calling Agent 4: Security & Privacy Risk...")
        # Only pass agent2 and agent3 output to agent4
        agent4_input = {
            "prompt_guard": agent2_output,
            "policy_match": agent3_output
        }
        final_report = agent4_risk_suggestion(agent4_input, None)
        if final_report.get('error'):
            raise Exception(f"Agent 4 failed: {final_report.get('error_details')}")

        logger.info("Analysis complete, returning report to frontend.")
        return make_response(True, data=final_report)

    except Exception as e:
        logger.error(f"Error occurred during pipeline execution: {e}", exc_info=True)
        return make_response(False, error={"message": str(e)})
    finally:
        if 'local_file_path' in locals() and local_file_path and os.path.exists(local_file_path):
            os.remove(local_file_path)
            logger.info(f"[API] Cleaned up temporary file: {local_file_path}")

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)

