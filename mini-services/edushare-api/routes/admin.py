from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Resource, Category, Download, StudyGroup, Notification, AdminLog
from sqlalchemy import func
import json

admin_bp = Blueprint('admin', __name__)


def require_admin(user_id):
    user = User.query.get(user_id)
    return user and user.role == 'admin'


@admin_bp.before_request
@jwt_required()
def check_admin():
    user_id = int(get_jwt_identity())
    if not require_admin(user_id):
        return jsonify({'error': 'Admin access required'}), 403


@admin_bp.route('/dashboard', methods=['GET'])
def dashboard():
    stats = {
        'users': User.query.count(),
        'resources': Resource.query.count(),
        'pending': Resource.query.filter_by(status='pending').count(),
        'approved': Resource.query.filter_by(status='approved').count(),
        'downloads': db.session.query(func.sum(Resource.download_count)).scalar() or 0,
        'groups': StudyGroup.query.count(),
    }

    # Recent activity
    logs = AdminLog.query.order_by(AdminLog.created_at.desc()).limit(10).all()

    # User growth (last 7 registrations)
    recent_users = User.query.order_by(User.created_at.desc()).limit(7).all()

    # Resource type distribution
    type_dist = db.session.query(Resource.file_type, func.count(Resource.id)).group_by(Resource.file_type).all()

    return jsonify({
        'stats': stats,
        'recentActivity': [l.to_dict() for l in logs],
        'recentUsers': [u.to_dict() for u in recent_users],
        'typeDistribution': dict(type_dist),
    })


@admin_bp.route('/resources/pending', methods=['GET'])
def pending_resources():
    resources = Resource.query.filter_by(status='pending').order_by(Resource.created_at.desc()).all()
    return jsonify([r.to_dict() for r in resources])


@admin_bp.route('/resources/<int:resource_id>/approve', methods=['PUT'])
def approve_resource(resource_id):
    admin_id = int(get_jwt_identity())

    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    resource.status = 'approved'
    log = AdminLog(
        admin_id=admin_id,
        action='approve_resource',
        target_type='resource',
        target_id=resource_id,
        details=json.dumps({'status': 'approved'}),
    )
    db.session.add(log)

    # Notify uploader
    notif = Notification(
        user_id=resource.uploader_id,
        type='resource_approved',
        title='Resource Approved',
        message=f'Your resource "{resource.title}" has been approved',
        reference_id=resource_id,
        reference_type='resource',
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({'message': 'Resource approved'})


@admin_bp.route('/resources/<int:resource_id>/reject', methods=['PUT'])
def reject_resource(resource_id):
    admin_id = int(get_jwt_identity())

    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    resource.status = 'rejected'
    log = AdminLog(
        admin_id=admin_id,
        action='reject_resource',
        target_type='resource',
        target_id=resource_id,
        details=json.dumps({'status': 'rejected'}),
    )
    db.session.add(log)

    notif = Notification(
        user_id=resource.uploader_id,
        type='resource_rejected',
        title='Resource Rejected',
        message=f'Your resource "{resource.title}" has been rejected',
        reference_id=resource_id,
        reference_type='resource',
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({'message': 'Resource rejected'})


@admin_bp.route('/users', methods=['GET'])
def all_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([u.to_dict() for u in users])


@admin_bp.route('/users/<int:user_id>/ban', methods=['PUT'])
def toggle_ban(user_id):
    admin_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    user.is_active = not user.is_active
    action = 'unban_user' if user.is_active else 'ban_user'
    log = AdminLog(
        admin_id=admin_id,
        action=action,
        target_type='user',
        target_id=user_id,
        details=json.dumps({'isActive': user.is_active}),
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({'message': f'User {"unbanned" if user.is_active else "banned"}', 'isActive': user.is_active})


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
def update_role(user_id):
    admin_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json()
    new_role = data.get('role')
    if new_role not in ['student', 'moderator', 'admin']:
        return jsonify({'error': 'Invalid role'}), 400

    user.role = new_role
    log = AdminLog(
        admin_id=admin_id,
        action='update_role',
        target_type='user',
        target_id=user_id,
        details=json.dumps({'newRole': new_role}),
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({'message': f'Role updated to {new_role}'})


@admin_bp.route('/logs', methods=['GET'])
def activity_logs():
    logs = AdminLog.query.order_by(AdminLog.created_at.desc()).limit(100).all()
    return jsonify([l.to_dict() for l in logs])
