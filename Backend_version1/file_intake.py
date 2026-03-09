import json
import boto3
import logging
import os
import zipfile
import fitz # PyMuPDF
import shutil

# --- Initialization ---
logger = logging.getLogger()
logger.setLevel(logging.INFO)

s3_client = boto3.client('s3')

# --- Helper Functions: File Handlers ---
def process_pdf(file_path):
    """Extract text from a PDF file."""
    try:
        doc = fitz.open(file_path)
        text = ""
        for page in doc:
            text += page.get_text()
        logger.info(f"Successfully extracted {len(text)} characters from PDF {os.path.basename(file_path)}.")
        return text
    except Exception as e:
        logger.error(f"Error processing PDF file: {e}")
        return ""

def process_text_file(file_path):
    """Extract text from text files (e.g., .py, .md, .txt)."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            text = f.read()
        logger.info(f"Successfully read text file {os.path.basename(file_path)}.")
        return text
    except Exception as e:
        logger.error(f"Error reading text file: {e}")
        return ""

def process_zip(file_path, temp_dir):
    """Unzip ZIP file and process its contents."""
    all_text = ""
    try:
        with zipfile.ZipFile(file_path, 'r') as zip_ref:
            zip_ref.extractall(temp_dir)
            logger.info(f"Successfully unzipped {os.path.basename(file_path)} to {temp_dir}.")
            
            for root, _, files in os.walk(temp_dir):
                for filename in files:
                    if filename.endswith('.zip') or filename.startswith('__MACOSX'):
                        continue

                    full_path = os.path.join(root, filename)
                    file_ext = os.path.splitext(filename)[1].lower()
                    
                    content = ""
                    if file_ext == '.pdf':
                        content = process_pdf(full_path)
                    elif file_ext in ['.py', '.js', '.md', '.txt', '.html', '.css']:
                        content = process_text_file(full_path)
                    
                    if content:
                        all_text += f"\n\n--- Content from {filename} ---\n\n{content}"
        return all_text
    except Exception as e:
        logger.error(f"Error processing ZIP file: {e}")
        return ""

# --- Lambda Main Handler (Updated) ---
def lambda_handler(event, context):
    """
    Agent 1: File Intake.
    Receives input event, intelligently handles local file path (for testing) or S3 key (for cloud).
    """
    logger.info(f"Received event: {json.dumps(event)}")
    
    prompt_text = event.get('promptText', '')
    s3_key = event.get('s3Key')
    local_file_path = event.get('localFilePath') # New: key for local testing

    # If no file input, pass prompt directly to next step
    if not s3_key and not local_file_path:
        logger.info("No file in input, passing prompt to next step.")
        return {
            'promptText': prompt_text,
            'extractedFileText': ''
        }

    # --- Path logic: smartly determine local or cloud mode ---
    temp_file_path = None
    file_source_is_local = False
    
    if local_file_path:
        # Local development mode
        logger.info(f"Detected local development mode, using path: {local_file_path}")
        temp_file_path = local_file_path
        file_source_is_local = True
    elif s3_key:
        # Cloud mode
        logger.info(f"Detected cloud mode, using S3 key: {s3_key}")
        bucket_name = s3_key.split('/')[0] 
        object_key = '/'.join(s3_key.split('/')[1:])
        file_name = os.path.basename(object_key)
        temp_file_path = f"/tmp/{file_name}" # Lambda can only write to /tmp/
        
        try:
            s3_client.download_file(bucket_name, object_key, temp_file_path)
            logger.info(f"Successfully downloaded file from s3://{bucket_name}/{object_key} to {temp_file_path}")
        except Exception as e:
            logger.error(f"Error downloading file from S3: {e}")
            return {'error': 'Failed to download file from S3.', 'error_details': str(e)}
    
    # --- Core processing logic (unchanged from before) ---
    try:
        file_name = os.path.basename(temp_file_path)
        file_ext = os.path.splitext(file_name)[1].lower()
        
        extracted_text = ""
        if file_ext == '.pdf':
            extracted_text = process_pdf(temp_file_path)
        elif file_ext == '.zip':
            unzip_dir = f"/tmp/{file_name}_unzipped"
            if os.path.exists(unzip_dir):
                shutil.rmtree(unzip_dir) # Clean up old unzip dir
            os.makedirs(unzip_dir, exist_ok=True)
            extracted_text = process_zip(temp_file_path, unzip_dir)
        elif file_ext in ['.py', '.js', '.md', '.txt', '.html', '.css']:
            extracted_text = process_text_file(temp_file_path)
        else:
            logger.warning(f"Unsupported file type: {file_ext}")
            extracted_text = f"File {file_name} type is not supported."

        # If file was downloaded from S3, clean up /tmp dir after processing
        if not file_source_is_local and os.path.exists(temp_file_path):
            os.remove(temp_file_path)

        return {
            'promptText': prompt_text,
            'extractedFileText': extracted_text
        }
    except Exception as e:
        logger.error(f"Main process error while handling file: {e}")
        return {'error': 'File Intake Agent failed.', 'error_details': str(e)}

# --- New local test example ---
if __name__ == '__main__':
    # Simulate a local test environment
    print("--- Running local test ---")
    
    # 1. Create a temporary test directory and files
    test_dir = 'local_test_files'
    if os.path.exists(test_dir):
        shutil.rmtree(test_dir)
    os.makedirs(test_dir, exist_ok=True)
    
    # Create a python file and a text file
    py_file_path = os.path.join(test_dir, 'sample.py')
    txt_file_path = os.path.join(test_dir, 'readme.txt')
    with open(py_file_path, 'w') as f:
        f.write('print("Hello, World!")')
    with open(txt_file_path, 'w') as f:
        f.write('This is a test file.')
        
    # Package these two files into a zip
    zip_file_path = os.path.join(test_dir, 'project.zip')
    with zipfile.ZipFile(zip_file_path, 'w') as zipf:
        zipf.write(py_file_path, os.path.basename(py_file_path))
        zipf.write(txt_file_path, os.path.basename(txt_file_path))
        
    print(f"Created test file: {zip_file_path}")

    # 2. Construct a local test event
    # Note: we use localFilePath instead of s3Key
    local_test_event = {
        "promptText": "This is my project, please analyze.",
        "localFilePath": zip_file_path
    }
    
    # 3. Directly call lambda_handler function
    result = lambda_handler(local_test_event, None)
    
    # 4. Print result
    print("\n--- Local test result ---")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    print("--------------------")

    # 5. Clean up test files
    shutil.rmtree(test_dir)
    print(f"Cleaned up test directory: {test_dir}")
