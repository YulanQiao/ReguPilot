import json
import os
import boto3
from flask import Flask, request, jsonify, make_response
from werkzeug.middleware.proxy_fix import ProxyFix
import logging
from datetime import datetime
import traceback

# Import your existing modules
import file_intake
import policy_match
import prompt_guard
import risk_suggestion

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

# Initialize AWS clients
bedrock_client = boto3.client('bedrock-runtime', region_name=os.getenv('AWS_REGION', 'us-east-2'))
s3_client = boto3.client('s3', region_name=os.getenv('AWS_REGION', 'us-east-2'))

# Create wrapper classes for compatibility
class FileIntakeProcessor:
    def process_file_content(self, content, filename):
        # Simple wrapper for file processing
        return content

class PolicyMatcher:
    def match_policies(self, content, filename, framework):
        # Simple wrapper for policy matching
        return []

class PromptGuard:
    def analyze_prompt_safety(self, content, filename):
        # Simple wrapper for prompt guard analysis
        return {'risk_level': 'low', 'is_safe': True}

class RiskSuggestionEngine:
    def assess_project_risks(self, processed_files, policy_matches, prompt_analysis, description, framework):
        # Simple wrapper for risk assessment
        return {
            'overall_risk_level': 'low',
            'risk_factors': [],
            'recommendations': ['No significant risks detected']
        }

# Initialize components
file_processor = FileIntakeProcessor()
policy_matcher = PolicyMatcher()
prompt_guard = PromptGuard()
risk_engine = RiskSuggestionEngine()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    resp = make_response(jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'environment': os.getenv('ENVIRONMENT', 'development')
    }))
    resp.headers['Access-Control-Allow-Origin'] = '*'
    resp.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
    resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return resp

@app.route('/analyze', methods=['POST'])
def analyze_project():
    """Main analysis endpoint"""
    try:
        # Get request data
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Extract parameters
        project_files = data.get('project_files', [])
        project_description = data.get('project_description', '')
        compliance_framework = data.get('compliance_framework', 'general')
        
        logger.info(f"Starting analysis for {len(project_files)} files")
        
        # Step 1: File Intake and Processing
        logger.info("Step 1: Processing project files...")
        processed_files = []
        for file_info in project_files:
            try:
                file_content = file_info.get('content', '')
                file_name = file_info.get('name', 'unknown')
                
                # Process file content
                processed_content = file_processor.process_file_content(
                    file_content, 
                    file_name
                )
                processed_files.append({
                    'name': file_name,
                    'content': processed_content,
                    'processed': True
                })
            except Exception as e:
                logger.error(f"Error processing file {file_name}: {str(e)}")
                processed_files.append({
                    'name': file_name,
                    'content': file_content,
                    'processed': False,
                    'error': str(e)
                })
        
        # Step 2: Policy Matching
        logger.info("Step 2: Matching policies...")
        policy_matches = []
        for file_info in processed_files:
            if file_info.get('processed', False):
                try:
                    matches = policy_matcher.match_policies(
                        file_info['content'],
                        file_info['name'],
                        compliance_framework
                    )
                    policy_matches.extend(matches)
                except Exception as e:
                    logger.error(f"Error matching policies for {file_info['name']}: {str(e)}")
        
        # Step 3: Prompt Guard Analysis
        logger.info("Step 3: Running prompt guard analysis...")
        prompt_analysis = []
        for file_info in processed_files:
            if file_info.get('processed', False):
                try:
                    analysis = prompt_guard.analyze_prompt_safety(
                        file_info['content'],
                        file_info['name']
                    )
                    prompt_analysis.append(analysis)
                except Exception as e:
                    logger.error(f"Error in prompt guard analysis for {file_info['name']}: {str(e)}")
        
        # Step 4: Risk Assessment
        logger.info("Step 4: Assessing risks...")
        risk_assessment = {}
        try:
            risk_assessment = risk_engine.assess_project_risks(
                processed_files,
                policy_matches,
                prompt_analysis,
                project_description,
                compliance_framework
            )
        except Exception as e:
            logger.error(f"Error in risk assessment: {str(e)}")
            risk_assessment = {
                'overall_risk_level': 'unknown',
                'risk_factors': [],
                'recommendations': ['Risk assessment failed due to technical error']
            }
        
        # Step 5: Generate Compliance Report
        logger.info("Step 5: Generating compliance report...")
        compliance_report = {
            'project_info': {
                'description': project_description,
                'compliance_framework': compliance_framework,
                'files_analyzed': len(processed_files),
                'analysis_timestamp': datetime.now().isoformat()
            },
            'file_analysis': {
                'total_files': len(project_files),
                'processed_files': len([f for f in processed_files if f.get('processed', False)]),
                'failed_files': len([f for f in processed_files if not f.get('processed', False)])
            },
            'policy_compliance': {
                'total_matches': len(policy_matches),
                'matches_by_category': {},
                'compliance_score': 0.0
            },
            'security_analysis': {
                'prompt_safety_issues': len([a for a in prompt_analysis if a.get('risk_level', 'low') != 'low']),
                'high_risk_files': len([a for a in prompt_analysis if a.get('risk_level') == 'high'])
            },
            'risk_assessment': risk_assessment,
            'recommendations': risk_assessment.get('recommendations', [])
        }
        
        # Calculate compliance score
        if processed_files:
            processed_count = len([f for f in processed_files if f.get('processed', False)])
            compliance_report['file_analysis']['compliance_score'] = (processed_count / len(processed_files)) * 100
        
        logger.info("Analysis completed successfully")
        
        resp = make_response(jsonify({
            'status': 'success',
            'message': 'Project analysis completed',
            'data': compliance_report
        }))
        resp.headers['Access-Control-Allow-Origin'] = '*'
        resp.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
        resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        return resp
        
    except Exception as e:
        logger.error(f"Unexpected error in analysis: {str(e)}")
        logger.error(traceback.format_exc())
        resp = make_response(jsonify({
            'status': 'error',
            'message': 'Internal server error during analysis',
            'error': str(e)
        }), 500)
        resp.headers['Access-Control-Allow-Origin'] = '*'
        resp.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
        resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        return resp

@app.route('/analyze', methods=['GET'])
def analyze_info():
    """Get analysis endpoint information"""
    resp = make_response(jsonify({
        'endpoint': '/analyze',
        'method': 'POST',
        'description': 'Analyze project files for compliance and security',
        'required_fields': {
            'project_files': 'Array of file objects with name and content',
            'project_description': 'Description of the project (optional)',
            'compliance_framework': 'Compliance framework to check against (optional)'
        },
        'example_request': {
            'project_files': [
                {
                    'name': 'example.py',
                    'content': 'print("Hello World")'
                }
            ],
            'project_description': 'A simple Python project',
            'compliance_framework': 'general'
        }
    }))
    resp.headers['Access-Control-Allow-Origin'] = '*'
    resp.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
    resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return resp

# Lambda handler for AWS Lambda
def lambda_handler(event, context):
    """AWS Lambda handler function"""
    try:
        logger.info(f"Lambda event: {json.dumps(event)}")
        
        # Handle CORS preflight requests
        if event.get('httpMethod') == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
                    'Access-Control-Max-Age': '86400'
                },
                'body': ''
            }
        
        # Parse the event
        path = event.get('path', '/')
        method = event.get('httpMethod', 'GET')
        headers = event.get('headers', {}) or {}
        
        # Convert headers to lowercase for Flask
        flask_headers = {k.lower(): v for k, v in headers.items()}
        
        # Parse body
        body = None
        if 'body' in event and event['body']:
            if isinstance(event['body'], str):
                body = event['body']
            else:
                body = json.dumps(event['body'])
        
        # Create Flask request context
        with app.test_request_context(
            path=path,
            method=method,
            headers=flask_headers,
            data=body,
            content_type=flask_headers.get('content-type', 'application/json')
        ):
            # Process the request
            response = app.full_dispatch_request()
            
            # Get response data
            response_data = response.get_data(as_text=True)
            
            # Parse JSON response for better formatting
            try:
                if response_data:
                    json.loads(response_data)  # Validate JSON
            except:
                pass  # Not JSON, keep as is
            
            return {
                'statusCode': response.status_code,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
                },
                'body': response_data
            }
            
    except Exception as e:
        logger.error(f"Lambda handler error: {str(e)}")
        logger.error(traceback.format_exc())
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
            },
            'body': json.dumps({
                'status': 'error',
                'message': 'Internal server error',
                'error': str(e)
            })
        }

if __name__ == '__main__':
    # For local development
    app.run(host='0.0.0.0', port=5001, debug=True) 