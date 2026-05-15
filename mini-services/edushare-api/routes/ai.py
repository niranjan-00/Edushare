from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Resource, Category, Download
from sqlalchemy import func
import json
import os
import subprocess
import re

ai_bp = Blueprint('ai', __name__)


def call_llm(prompt, system_prompt=None):
    """Call the z-ai LLM CLI tool"""
    try:
        cmd = ['z-ai', 'chat', '--prompt', prompt]
        if system_prompt:
            cmd.extend(['--system', system_prompt])
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            output = result.stdout.strip()
            # Extract the response text (CLI may output extra lines)
            lines = output.split('\n')
            # Find JSON or text content
            for line in lines:
                line = line.strip()
                if line and not line.startswith('🚀') and not line.startswith('Z-AI'):
                    return line
            return output
        return None
    except Exception as e:
        print(f"LLM call error: {e}")
        return None


@ai_bp.route('/search', methods=['POST'])
def smart_search():
    """AI-enhanced search that understands natural language queries"""
    data = request.get_json()
    query = data.get('query', '').strip()
    if not query:
        return jsonify({'error': 'Query is required'}), 400

    # Use LLM to enhance search
    ai_insights = {}
    try:
        prompt = f"""Based on this educational search query: "{query}", generate relevant search keywords. 
Respond ONLY with a JSON object:
{{"keywords": "keyword1, keyword2, keyword3", "categories": ["Computer Science", "Mathematics"], "fileTypes": ["pdf", "ppt"], "suggestion": "brief helpful tip"}}"""

        result = call_llm(prompt)
        if result:
            json_match = re.search(r'\{[\s\S]*\}', result)
            if json_match:
                ai_insights = json.loads(json_match.group())
    except Exception as e:
        ai_insights = {"error": str(e)}

    # Perform search with AI-enhanced keywords
    search_terms = query
    if ai_insights.get('keywords'):
        search_terms = f"{query}, {ai_insights['keywords']}"

    conditions = []
    for term in search_terms.split(','):
        term = term.strip()
        if term and len(term) > 2:
            like_term = f'%{term}%'
            conditions.append(db.or_(
                Resource.title.ilike(like_term),
                Resource.description.ilike(like_term),
                Resource.subject.ilike(like_term),
                Resource.tags.ilike(like_term),
            ))

    if conditions:
        query_obj = Resource.query.filter_by(status='approved').filter(db.or_(*conditions))
    else:
        query_obj = Resource.query.filter_by(status='approved')

    resources = query_obj.order_by(Resource.download_count.desc()).limit(20).all()

    return jsonify({
        'resources': [r.to_dict() for r in resources],
        'aiInsights': ai_insights,
    })


@ai_bp.route('/recommend', methods=['GET'])
@jwt_required()
def recommend():
    """AI-powered resource recommendations based on user activity"""
    user_id = int(get_jwt_identity())
    limit = request.args.get('limit', 8, type=int)

    from models import User
    user_resources = Resource.query.filter_by(uploader_id=user_id).all()

    interests = set()
    subjects = set()
    categories = set()

    for r in user_resources:
        if r.subject:
            subjects.add(r.subject)
        if r.category_id:
            categories.add(r.category_id)
        if r.tags:
            try:
                tags = json.loads(r.tags)
                interests.update(tags)
            except:
                pass

    # Find similar resources
    query = Resource.query.filter_by(status='approved').filter(Resource.uploader_id != user_id)

    if categories:
        query = query.filter(Resource.category_id.in_(categories))

    recommended = query.order_by(Resource.rating_avg.desc(), Resource.download_count.desc()).limit(limit).all()

    if len(recommended) < limit:
        existing_ids = {r.id for r in recommended}
        existing_ids.update(r.id for r in user_resources)
        more = Resource.query.filter_by(status='approved').filter(~Resource.id.in_(existing_ids)).order_by(Resource.rating_avg.desc()).limit(limit - len(recommended)).all()
        recommended.extend(more)

    return jsonify({
        'recommendations': [r.to_dict() for r in recommended],
        'interests': list(interests)[:10],
        'subjects': list(subjects),
    })


@ai_bp.route('/summarize/<int:resource_id>', methods=['GET'])
@jwt_required()
def summarize_resource(resource_id):
    """AI-generated summary of a resource"""
    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    try:
        prompt = f"""Summarize this educational resource in 2-3 concise sentences:
Title: {resource.title}
Description: {resource.description or 'No description'}
Subject: {resource.subject or 'General'}
Type: {resource.file_type}

Focus on what students will learn."""

        result = call_llm(prompt)
        summary = result if result else (resource.description or 'No summary available')

        return jsonify({'summary': summary, 'resourceId': resource_id})
    except Exception as e:
        return jsonify({'summary': resource.description or 'No summary available', 'error': str(e)})
