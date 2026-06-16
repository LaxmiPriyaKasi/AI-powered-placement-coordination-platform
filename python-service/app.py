from flask import Flask, request, jsonify
from flask_cors import CORS
import chromadb
from anthropic import Anthropic
import PyPDF2
import os
import json
import uuid
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(env_path)

app = Flask(__name__)
CORS(app)

# Initialize Anthropic client
client = Anthropic(api_key=os.getenv('CLAUDE_API_KEY'))

# Initialize ChromaDB
chroma_client = chromadb.Client()

# Create or get collection
try:
    collection = chroma_client.get_collection(name="student_resumes")
except:
    collection = chroma_client.create_collection(name="student_resumes")

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'python-microservice'})

@app.route('/parse-resume', methods=['POST'])
def parse_resume():
    """
    Parse a single resume and extract structured information
    """
    try:
        if 'resume' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        file = request.files['resume']
        if file.filename == '':
            return jsonify({'error': 'Empty filename'}), 400

        # Save file temporarily
        filename = f"{uuid.uuid4()}_{file.filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        # Extract text from PDF
        resume_text = extract_text_from_pdf(filepath)

        # Extract structured data using Claude
        structured_data = extract_resume_data(resume_text)

        # Calculate ATS score
        ats_score = calculate_ats_score(resume_text, structured_data)
        structured_data['ats_score'] = ats_score

        # Generate unique student ID
        student_id = str(uuid.uuid4())
        structured_data['id'] = student_id

        # Store in ChromaDB
        try:
            collection.add(
                documents=[resume_text],
                metadatas=[{
                    'id': student_id,
                    'name': structured_data.get('name', 'Unknown'),
                    'skills': ','.join(structured_data.get('primary_skills', [])),
                    'yoe': str(structured_data.get('years_of_experience', 0)),
                    'ats_score': str(ats_score),
                    'email': structured_data.get('email', ''),
                    'phone': structured_data.get('phone', ''),
                    'resume_path': filepath
                }],
                ids=[student_id]
            )
        except Exception as e:
            print(f"ChromaDB storage error: {str(e)}")

        # Clean up temporary file
        # os.remove(filepath)

        return jsonify({
            'success': True,
            'student': structured_data
        })

    except Exception as e:
        print(f"Error processing resume: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/match-candidates', methods=['POST'])
def match_candidates():
    """
    Match candidates to job description using vector search and AI ranking
    """
    try:
        data = request.json
        jd_text = data.get('jdText', '')

        if not jd_text:
            return jsonify({'error': 'No job description provided'}), 400

        # Extract JD requirements using Claude
        jd_requirements = extract_jd_requirements(jd_text)

        # Query ChromaDB for similar resumes
        results = collection.query(
            query_texts=[jd_text],
            n_results=min(10, collection.count())
        )

        # Prepare candidates data
        candidates = []
        for i in range(len(results['ids'][0])):
            metadata = results['metadatas'][0][i]
            candidates.append({
                'id': metadata['id'],
                'name': metadata['name'],
                'skills': metadata['skills'].split(','),
                'yoe': metadata['yoe'],
                'ats_score': metadata['ats_score'],
                'email': metadata.get('email', ''),
                'phone': metadata.get('phone', ''),
                'distance': results['distances'][0][i]
            })

        # Rank candidates using Claude
        ranked_candidates = rank_candidates(candidates, jd_requirements, jd_text)

        return jsonify({
            'success': True,
            'matches': ranked_candidates[:3],  # Top 3
            'jd_requirements': jd_requirements
        })

    except Exception as e:
        print(f"Error matching candidates: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/parse-jd', methods=['POST'])
def parse_jd():
    """
    Parse job description PDF and extract text
    """
    try:
        if 'jd' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        file = request.files['jd']
        if file.filename == '':
            return jsonify({'error': 'Empty filename'}), 400

        # Save file temporarily
        filename = f"{uuid.uuid4()}_{file.filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        # Extract text from PDF
        jd_text = extract_text_from_pdf(filepath)

        # Clean up temporary file
        os.remove(filepath)

        return jsonify({
            'success': True,
            'text': jd_text
        })

    except Exception as e:
        print(f"Error parsing JD: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/reset-collection', methods=['POST'])
def reset_collection():
    """
    Reset the ChromaDB collection (for testing)
    """
    try:
        global collection
        chroma_client.delete_collection(name="student_resumes")
        collection = chroma_client.create_collection(name="student_resumes")
        return jsonify({'success': True, 'message': 'Collection reset'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def extract_text_from_pdf(filepath):
    """
    Extract text content from PDF file
    """
    text = ''
    try:
        with open(filepath, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + '\n'
    except Exception as e:
        print(f"PDF extraction error: {str(e)}")
        raise
    return text

def extract_resume_data(text):
    """
    Use Claude to extract structured information from resume text
    """
    prompt = f"""Extract structured information from this resume and return ONLY valid JSON.

Resume Text:
{text}

Return a JSON object with this exact structure:
{{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "+91-XXXXXXXXXX",
  "primary_skills": ["skill1", "skill2", ...],
  "years_of_experience": 0,
  "role_titles": ["title1", "title2"],
  "secondary_skills": ["leadership", "teamwork", ...],
  "education": "Degree, Institution",
  "projects": ["project1", "project2"],
  "certifications": ["cert1", "cert2"]
}}

Rules:
- primary_skills: technical skills only (programming languages, frameworks, tools)
- years_of_experience: total years as a number (0 for fresh graduates)
- secondary_skills: soft skills like leadership, communication, teamwork
- Return empty arrays if information not found
- Return ONLY the JSON object, no additional text"""

    try:
        message = client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=2000,
            messages=[{
                "role": "user",
                "content": prompt
            }]
        )

        response_text = message.content[0].text

        # Extract JSON from response
        json_match = response_text[response_text.find('{'):response_text.rfind('}')+1]
        extracted_data = json.loads(json_match)

        return extracted_data

    except Exception as e:
        print(f"Claude extraction error: {str(e)}")
        # Return default structure on error
        return {
            'name': 'Unknown',
            'email': '',
            'phone': '',
            'primary_skills': [],
            'years_of_experience': 0,
            'role_titles': [],
            'secondary_skills': [],
            'education': '',
            'projects': [],
            'certifications': []
        }

def calculate_ats_score(resume_text, structured_data):
    """
    Calculate ATS score based on resume quality
    """
    score = 0

    # Contact information (20 points)
    if structured_data.get('email'):
        score += 10
    if structured_data.get('phone'):
        score += 10

    # Skills (30 points)
    skills_count = len(structured_data.get('primary_skills', []))
    score += min(skills_count * 5, 30)

    # Experience (20 points)
    yoe = structured_data.get('years_of_experience', 0)
    score += min(yoe * 5, 20)

    # Projects (15 points)
    projects_count = len(structured_data.get('projects', []))
    score += min(projects_count * 5, 15)

    # Certifications (10 points)
    certs_count = len(structured_data.get('certifications', []))
    score += min(certs_count * 5, 10)

    # Format quality (5 points) - check if resume has good structure
    if structured_data.get('education') and len(resume_text) > 500:
        score += 5

    return min(score, 100)

def extract_jd_requirements(jd_text):
    """
    Extract requirements from job description using Claude
    """
    prompt = f"""Analyze this job description and extract key requirements as JSON.

Job Description:
{jd_text}

Return JSON with:
{{
  "role": "Job Title",
  "required_skills": ["skill1", "skill2", ...],
  "preferred_skills": ["skill1", "skill2", ...],
  "experience_required": "X years",
  "education": "Degree requirement",
  "responsibilities": ["resp1", "resp2", ...]
}}

Return ONLY valid JSON, no additional text."""

    try:
        message = client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=1500,
            messages=[{
                "role": "user",
                "content": prompt
            }]
        )

        response_text = message.content[0].text
        json_match = response_text[response_text.find('{'):response_text.rfind('}')+1]
        return json.loads(json_match)

    except Exception as e:
        print(f"JD extraction error: {str(e)}")
        return {
            'role': 'Unknown',
            'required_skills': [],
            'preferred_skills': [],
            'experience_required': '0',
            'education': '',
            'responsibilities': []
        }

def rank_candidates(candidates, jd_requirements, jd_text):
    """
    Rank candidates using Claude AI
    """
    prompt = f"""Rank these candidates for this job description and return the top 3.

Job Description:
{jd_text}

JD Requirements:
{json.dumps(jd_requirements, indent=2)}

Candidates:
{json.dumps(candidates, indent=2)}

Analyze each candidate based on:
1. Skills match (required vs. preferred)
2. Years of experience alignment
3. ATS score quality
4. Overall fit for role

Return JSON array of top 3 candidates with this structure:
[
  {{
    "id": "candidate_id",
    "name": "name",
    "match_score": 85,
    "matching_strengths": ["strength1", "strength2"],
    "potential_gaps": ["gap1", "gap2"],
    "recommendation": "Brief hiring recommendation",
    "skills": ["skill1", "skill2"],
    "yoe": "X years",
    "ats_score": 85
  }}
]

Return ONLY valid JSON array, no additional text."""

    try:
        message = client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=3000,
            messages=[{
                "role": "user",
                "content": prompt
            }]
        )

        response_text = message.content[0].text
        json_match = response_text[response_text.find('['):response_text.rfind(']')+1]
        return json.loads(json_match)

    except Exception as e:
        print(f"Ranking error: {str(e)}")
        # Return top 3 by ATS score as fallback
        sorted_candidates = sorted(candidates, key=lambda x: float(x.get('ats_score', 0)), reverse=True)
        return sorted_candidates[:3]

if __name__ == '__main__':
    print("Starting Python Microservice on port 5000...")
    print(f"Claude API Key present: {bool(os.getenv('CLAUDE_API_KEY'))}")
    app.run(port=5000, debug=True, host='0.0.0.0')
