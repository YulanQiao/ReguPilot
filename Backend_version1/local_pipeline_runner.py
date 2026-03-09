import json
import os
import shutil
import zipfile

# Import lambda_handler functions from our agent files
from file_intake import lambda_handler as agent1_file_intake
from prompt_guard import lambda_handler as agent2_prompt_guard
from policy_match import lambda_handler as agent3_policy_match
from risk_suggestion import lambda_handler as agent4_risk_suggestion

# ===================================================================
# === Local Test Configuration ===
# Please paste your Knowledge Base ID from the AWS Bedrock console here
LOCAL_KB_ID = "JGBU4VVIH7" 
# ===================================================================

def run_local_pipeline():
    """
    Simulate the Step Functions workflow locally, calling all four agents in order.
    """
    print("=============================================")
    print("===   Starting Local Multi-Agent Pipeline Test   ===")
    print("=============================================")

    if LOCAL_KB_ID == "YOUR_KNOWLEDGE_BASE_ID_HERE":
        print("\n*** WARNING: Please set your LOCAL_KB_ID in local_pipeline_runner.py! ***\n")
        return

    # --- Preparation ---
    test_dir = 'local_test_files_pipeline'
    if os.path.exists(test_dir):
        shutil.rmtree(test_dir)
    os.makedirs(test_dir, exist_ok=True)
    
    py_file_path = os.path.join(test_dir, 'sample.py')
    with open(py_file_path, 'w') as f:
        f.write('def calculate_interest(principal, rate): return principal * rate')
        
    zip_file_path = os.path.join(test_dir, 'project_for_pipeline.zip')
    with zipfile.ZipFile(zip_file_path, 'w') as zipf:
        zipf.write(py_file_path, os.path.basename(py_file_path))
    print(f"\n[Preparation] Created test file: {zip_file_path}")

    # --- Define the initial input for the pipeline ---
    initial_event = {
        "promptText": "This is an application for calculating financial products, please analyze its compliance.",
        "localFilePath": zip_file_path
    }
    print(f"[Input] Initial pipeline input: {json.dumps(initial_event, indent=2)}")

    # --- Step 1: Call Agent 1 (File Intake) ---
    print("\n>>> [Step 1] Calling Agent 1: File Intake...")
    agent1_output = agent1_file_intake(initial_event, None)
    print("<<< [Step 1] Agent 1 Output:", json.dumps(agent1_output, indent=2, ensure_ascii=False))
    if agent1_output.get('error'):
        print("\nPipeline terminated due to Agent 1 error.")
        return

    # --- Step 2: Call Agent 2 (Prompt Guard) ---
    print("\n>>> [Step 2] Calling Agent 2: Prompt Guard...")
    agent2_output = agent2_prompt_guard(agent1_output, None)
    print("<<< [Step 2] Agent 2 Output:", json.dumps(agent2_output, indent=2, ensure_ascii=False))
    if agent2_output.get('error'):
        print("\nPipeline terminated due to Agent 2 error.")
        return

    # --- Step 3: Call Agent 3 (Policy Match) ---
    print("\n>>> [Step 3] Calling Agent 3: Policy Match...")
    # Inject local KB ID into the event
    agent2_output['knowledge_base_id_override'] = LOCAL_KB_ID
    agent3_output = agent3_policy_match(agent2_output, None)
    print("<<< [Step 3] Agent 3 Output:", json.dumps(agent3_output, indent=2, ensure_ascii=False))
    if agent3_output.get('error'):
        print("\nPipeline terminated due to Agent 3 error.")
        return

    # --- Step 4: Call Agent 4 (Risk & Suggestion) ---
    print("\n>>> [Step 4] Calling Agent 4: Risk & Suggestion...")
    agent4_output = agent4_risk_suggestion(agent3_output, None)
    print("<<< [Step 4] Agent 4 Output (Final Report):", json.dumps(agent4_output, indent=2, ensure_ascii=False))
    if agent4_output.get('error'):
        print("\nPipeline terminated due to Agent 4 error.")
        return

    # --- Cleanup ---
    shutil.rmtree(test_dir)
    print(f"\n[Cleanup] Cleaned up test directory: {test_dir}")
    print("\n=============================================")
    print("===      Local Multi-Agent Pipeline Test Complete      ===")
    print("=============================================")


if __name__ == '__main__':
    run_local_pipeline()
