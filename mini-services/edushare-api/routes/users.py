from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Resource, Rating, SavedResource, Download, GroupMember, Notification
from sqlalchemy import func

users_bp = Blueprint('users', __name__)


@users_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def user_dashboard():
    user_id = int(get_jwt_identity())

    uploads_count = Resource.query.filter_by(uploader_id=user_id).count()
    downloads_count = Download.query.join(Resource).filter(Resource.uploader_id == user_id).count()
    my_downloads = Download.query.filter_by(user_id=user_id).count()

    avg_rating = db.session.query(func.avg(Rating.rating)).join(Resource).filter(Resource.uploader_id == user_id).scalar()
    groups_count = GroupMember.query.filter_by(user_id=user_id).count()
    saved_count = SavedResource.query.filter_by(user_id=user_id).count()
    unread_notifications = Notification.query.filter_by(user_id=user_id, is_read=False).count()

    recent_uploads = Resource.query.filter_by(uploader_id=user_id).order_by(Resource.created_at.desc()).limit(5).all()
    recent_notifications = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).limit(5).all()

    return jsonify({
        'stats': {
            'uploads': uploads_count,
            'downloads': my_downloads,
            'avgRating': round(avg_rating, 1) if avg_rating else 0.0,
            'groups': groups_count,
            'saved': saved_count,
            'unreadNotifications': unread_notifications,
        },
        'recentUploads': [r.to_dict() for r in recent_uploads],
        'recentNotifications': [n.to_dict() for n in recent_notifications],
    })


@users_bp.route('/saved', methods=['GET'])
@jwt_required()
def get_saved():
    user_id = int(get_jwt_identity())
    saved = SavedResource.query.filter_by(user_id=user_id).order_by(SavedResource.created_at.desc()).all()
    return jsonify([s.to_dict() for s in saved])


@users_bp.route('/saved/<int:resource_id>', methods=['POST'])
@jwt_required()
def save_resource(resource_id):
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    folder_name = data.get('folderName', 'Default')

    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    existing = SavedResource.query.filter_by(user_id=user_id, resource_id=resource_id).first()
    if existing:
        return jsonify({'error': 'Already saved'}), 400

    saved = SavedResource(user_id=user_id, resource_id=resource_id, folder_name=folder_name)
    db.session.add(saved)
    db.session.commit()

    return jsonify({'message': 'Resource saved'}), 201


@users_bp.route('/saved/<int:resource_id>', methods=['DELETE'])
@jwt_required()
def unsave_resource(resource_id):
    user_id = int(get_jwt_identity())
    saved = SavedResource.query.filter_by(user_id=user_id, resource_id=resource_id).first()
    if not saved:
        return jsonify({'error': 'Not saved'}), 404

    db.session.delete(saved)
    db.session.commit()
    return jsonify({'message': 'Resource unsaved'})


@users_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_user_profile(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    upload_count = Resource.query.filter_by(uploader_id=user_id, status='approved').count()
    return jsonify({
        'user': user.to_dict(),
        'uploadCount': upload_count,
    })
