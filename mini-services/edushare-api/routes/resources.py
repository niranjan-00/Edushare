from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Resource, Category, Rating, Download, SavedResource
import os
from datetime import datetime
import json

resources_bp = Blueprint('resources', __name__)


@resources_bp.route('/', methods=['GET'])
def get_resources():
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 12, type=int)
    category = request.args.get('category', type=int)
    semester = request.args.get('semester')
    file_type = request.args.get('type')
    search = request.args.get('search')
    sort = request.args.get('sort', 'newest')  # newest, popular, top-rated

    query = Resource.query.filter_by(status='approved')

    if category:
        query = query.filter_by(category_id=category)
    if semester:
        query = query.filter_by(semester=semester)
    if file_type:
        query = query.filter_by(file_type=file_type)
    if search:
        search_term = f'%{search}%'
        query = query.filter(
            db.or_(
                Resource.title.ilike(search_term),
                Resource.description.ilike(search_term),
                Resource.subject.ilike(search_term),
                Resource.tags.ilike(search_term),
            )
        )

    # Sorting
    if sort == 'popular':
        query = query.order_by(Resource.download_count.desc())
    elif sort == 'top-rated':
        query = query.order_by(Resource.rating_avg.desc())
    else:
        query = query.order_by(Resource.created_at.desc())

    total = query.count()
    resources = query.offset((page - 1) * limit).limit(limit).all()

    # Get categories for filter
    categories = Category.query.all()

    return jsonify({
        'resources': [r.to_dict() for r in resources],
        'pagination': {
            'page': page,
            'limit': limit,
            'total': total,
            'pages': max(1, (total + limit - 1) // limit),
        },
        'categories': [c.to_dict() for c in categories],
    })


@resources_bp.route('/<int:resource_id>', methods=['GET'])
def get_resource(resource_id):
    resource = Resource.query.get(resource_id)
    if not resource or resource.status != 'approved':
        return jsonify({'error': 'Resource not found'}), 404

    # Increment view count
    resource.view_count = (resource.view_count or 0) + 1
    db.session.commit()

    # Get ratings
    ratings = Rating.query.filter_by(resource_id=resource_id).all()

    result = resource.to_dict()
    result['ratings'] = [r.to_dict() for r in ratings]

    return jsonify(result)


@resources_bp.route('/my', methods=['GET'])
@jwt_required()
def get_my_resources():
    user_id = int(get_jwt_identity())
    resources = Resource.query.filter_by(uploader_id=user_id).order_by(Resource.created_at.desc()).all()
    return jsonify([r.to_dict() for r in resources])


@resources_bp.route('/', methods=['POST'])
@jwt_required()
def upload_resource():
    user_id = int(get_jwt_identity())
    user = db.session.get(User if hasattr(db, 'User') else type('U', (), {}), user_id)

    title = request.form.get('title', '').strip()
    description = request.form.get('description', '').strip()
    category_id = request.form.get('categoryId', type=int)
    semester = request.form.get('semester', '').strip()
    subject = request.form.get('subject', '').strip()
    tags = request.form.get('tags', '[]')

    if not title:
        return jsonify({'error': 'Title is required'}), 400

    file = request.files.get('file')
    if not file:
        return jsonify({'error': 'No file uploaded'}), 400

    # Determine file type
    ext = os.path.splitext(file.filename)[1].lower().lstrip('.')
    type_map = {
        'pdf': 'pdf', 'ppt': 'ppt', 'pptx': 'ppt', 'doc': 'doc', 'docx': 'doc',
        'mp4': 'video', 'avi': 'video', 'mov': 'video',
        'jpg': 'image', 'jpeg': 'image', 'png': 'image', 'gif': 'image', 'webp': 'image',
        'zip': 'other', 'rar': 'other',
    }
    file_type = type_map.get(ext, 'other')

    # Save file
    from werkzeug.utils import secure_filename
    filename = f"{int(datetime.utcnow().timestamp())}-{secure_filename(file.filename)}"
    filepath = os.path.join('/home/z/my-project/mini-services/edushare-api/uploads/documents', filename)
    file.save(filepath)

    file_url = f'/uploads/documents/{filename}'
    file_size = os.path.getsize(filepath)

    resource = Resource(
        title=title,
        description=description,
        file_url=file_url,
        file_type=file_type,
        file_size=file_size,
        category_id=category_id,
        uploader_id=user_id,
        semester=semester,
        subject=subject,
        tags=tags,
        status='approved',  # Auto-approve for now
    )
    db.session.add(resource)
    db.session.commit()

    return jsonify({
        'message': 'Resource uploaded successfully',
        'resourceId': resource.id,
        'status': resource.status,
    }), 201


@resources_bp.route('/<int:resource_id>/download', methods=['POST'])
@jwt_required()
def download_resource(resource_id):
    user_id = int(get_jwt_identity())
    resource = Resource.query.get(resource_id)
    if not resource or resource.status != 'approved':
        return jsonify({'error': 'Resource not found'}), 404

    # Track download (once per user)
    existing = Download.query.filter_by(user_id=user_id, resource_id=resource_id).first()
    if not existing:
        download = Download(user_id=user_id, resource_id=resource_id)
        db.session.add(download)
        resource.download_count = (resource.download_count or 0) + 1
        db.session.commit()

    # Return file info (actual file serving would be via static route)
    return jsonify({
        'downloadUrl': resource.file_url,
        'title': resource.title,
        'fileType': resource.file_type,
    })


@resources_bp.route('/<int:resource_id>/rate', methods=['POST'])
@jwt_required()
def rate_resource(resource_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    rating_value = data.get('rating')
    review = data.get('review', '')

    if not rating_value or rating_value < 1 or rating_value > 5:
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400

    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    existing = Rating.query.filter_by(resource_id=resource_id, user_id=user_id).first()
    if existing:
        existing.rating = rating_value
        existing.review = review
    else:
        rating = Rating(resource_id=resource_id, user_id=user_id, rating=rating_value, review=review)
        db.session.add(rating)

    # Update average rating
    from sqlalchemy import func
    avg = db.session.query(func.avg(Rating.rating)).filter_by(resource_id=resource_id).scalar()
    resource.rating_avg = round(avg, 1) if avg else 0.0

    db.session.commit()
    return jsonify({'message': 'Rating submitted successfully', 'avgRating': resource.rating_avg})


@resources_bp.route('/<int:resource_id>', methods=['DELETE'])
@jwt_required()
def delete_resource(resource_id):
    user_id = int(get_jwt_identity())
    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    if resource.uploader_id != user_id:
        from models import User
        user = User.query.get(user_id)
        if user.role != 'admin':
            return jsonify({'error': 'Not authorized'}), 403

    db.session.delete(resource)
    db.session.commit()
    return jsonify({'message': 'Resource deleted'})


@resources_bp.route('/stats', methods=['GET'])
def get_resource_stats():
    """Get overall resource statistics"""
    from sqlalchemy import func
    total = Resource.query.filter_by(status='approved').count()
    by_type = db.session.query(Resource.file_type, func.count(Resource.id)).filter_by(status='approved').group_by(Resource.file_type).all()
    by_category = db.session.query(Category.name, func.count(Resource.id)).join(Resource).filter_by(status='approved').group_by(Category.name).all()
    total_downloads = db.session.query(func.sum(Resource.download_count)).filter_by(status='approved').scalar() or 0

    return jsonify({
        'total': total,
        'totalDownloads': total_downloads,
        'byType': {t: c for t, c in by_type},
        'byCategory': {c: count for c, count in by_category},
    })
