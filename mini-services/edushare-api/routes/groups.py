from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, StudyGroup, GroupMember, GroupMessage, GroupResource, Resource, User
import secrets
from datetime import datetime

groups_bp = Blueprint('groups', __name__)


@groups_bp.route('/', methods=['GET'])
@jwt_required()
def get_my_groups():
    user_id = int(get_jwt_identity())
    memberships = GroupMember.query.filter_by(user_id=user_id).all()
    groups = []
    for m in memberships:
        g = StudyGroup.query.get(m.group_id)
        if g:
            data = g.to_dict(current_user_id=user_id)
            groups.append(data)
    return jsonify(groups)


@groups_bp.route('/public', methods=['GET'])
@jwt_required()
def get_public_groups():
    user_id = int(get_jwt_identity())
    groups = StudyGroup.query.filter_by(is_private=False).order_by(StudyGroup.created_at.desc()).all()
    return jsonify([g.to_dict(current_user_id=user_id) for g in groups])


@groups_bp.route('/<int:group_id>', methods=['GET'])
@jwt_required()
def get_group(group_id):
    user_id = int(get_jwt_identity())
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404

    members = GroupMember.query.filter_by(group_id=group_id).all()
    is_member = any(m.user_id == user_id for m in members)

    data = group.to_dict(current_user_id=user_id)
    data['members'] = [m.to_dict() for m in members]
    data['isMember'] = is_member

    return jsonify(data)


@groups_bp.route('/', methods=['POST'])
@jwt_required()
def create_group():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    is_private = data.get('isPrivate', False)
    max_members = data.get('maxMembers', 50)

    if not name:
        return jsonify({'error': 'Group name is required'}), 400

    invite_code = secrets.token_hex(4).upper()

    group = StudyGroup(
        name=name,
        description=description,
        created_by=user_id,
        is_private=is_private,
        invite_code=invite_code,
        max_members=max_members,
    )
    db.session.add(group)
    db.session.flush()

    # Add creator as admin
    member = GroupMember(group_id=group.id, user_id=user_id, role='admin')
    db.session.add(member)

    # System message
    user = User.query.get(user_id)
    msg = GroupMessage(
        group_id=group.id,
        sender_id=user_id,
        message=f'{user.username} created the group',
        message_type='system',
    )
    db.session.add(msg)
    db.session.commit()

    return jsonify({
        'message': 'Group created successfully',
        'groupId': group.id,
        'inviteCode': invite_code,
    }), 201


@groups_bp.route('/<int:group_id>/join', methods=['POST'])
@jwt_required()
def join_group(group_id):
    user_id = int(get_jwt_identity())
    group = StudyGroup.query.get(group_id)
    if not group:
        return jsonify({'error': 'Group not found'}), 404

    if group.is_private:
        data = request.get_json() or {}
        code = data.get('inviteCode', '')
        if code != group.invite_code:
            return jsonify({'error': 'Invalid invite code for private group'}), 403

    existing = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if existing:
        return jsonify({'error': 'Already a member'}), 400

    member_count = GroupMember.query.filter_by(group_id=group_id).count()
    if member_count >= group.max_members:
        return jsonify({'error': 'Group is full'}), 400

    member = GroupMember(group_id=group_id, user_id=user_id, role='member')
    db.session.add(member)

    user = User.query.get(user_id)
    msg = GroupMessage(
        group_id=group_id,
        sender_id=user_id,
        message=f'{user.username} joined the group',
        message_type='system',
    )
    db.session.add(msg)
    db.session.commit()

    return jsonify({'message': 'Successfully joined the group'})


@groups_bp.route('/<int:group_id>/leave', methods=['POST'])
@jwt_required()
def leave_group(group_id):
    user_id = int(get_jwt_identity())
    membership = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if not membership:
        return jsonify({'error': 'Not a member'}), 400

    if membership.role == 'admin':
        admin_count = GroupMember.query.filter_by(group_id=group_id, role='admin').count()
        if admin_count <= 1:
            return jsonify({'error': 'Cannot leave as the only admin. Transfer admin role first.'}), 400

    user = User.query.get(user_id)
    msg = GroupMessage(
        group_id=group_id,
        sender_id=user_id,
        message=f'{user.username} left the group',
        message_type='system',
    )
    db.session.add(msg)
    db.session.delete(membership)
    db.session.commit()

    return jsonify({'message': 'Successfully left the group'})


@groups_bp.route('/<int:group_id>/messages', methods=['GET'])
@jwt_required()
def get_messages(group_id):
    user_id = int(get_jwt_identity())
    membership = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if not membership:
        return jsonify({'error': 'Not a member'}), 403

    messages = GroupMessage.query.filter_by(group_id=group_id).order_by(GroupMessage.created_at.asc()).limit(100).all()
    return jsonify([m.to_dict() for m in messages])


@groups_bp.route('/<int:group_id>/messages', methods=['POST'])
@jwt_required()
def send_message(group_id):
    user_id = int(get_jwt_identity())
    membership = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if not membership:
        return jsonify({'error': 'Not a member'}), 403

    data = request.get_json()
    message = data.get('message', '').strip()
    if not message:
        return jsonify({'error': 'Message cannot be empty'}), 400

    msg = GroupMessage(
        group_id=group_id,
        sender_id=user_id,
        message=message,
        message_type='text',
    )
    db.session.add(msg)
    db.session.commit()

    return jsonify(msg.to_dict()), 201


@groups_bp.route('/<int:group_id>/share-resource', methods=['POST'])
@jwt_required()
def share_resource(group_id):
    user_id = int(get_jwt_identity())
    membership = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if not membership:
        return jsonify({'error': 'Not a member'}), 403

    data = request.get_json()
    resource_id = data.get('resourceId')
    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    existing = GroupResource.query.filter_by(group_id=group_id, resource_id=resource_id).first()
    if existing:
        return jsonify({'error': 'Resource already shared in this group'}), 400

    gr = GroupResource(group_id=group_id, resource_id=resource_id, shared_by=user_id)
    db.session.add(gr)

    user = User.query.get(user_id)
    msg = GroupMessage(
        group_id=group_id,
        sender_id=user_id,
        message=f'Shared: {resource.title}',
        message_type='file',
    )
    db.session.add(msg)
    db.session.commit()

    return jsonify({'message': 'Resource shared successfully'})


@groups_bp.route('/<int:group_id>/resources', methods=['GET'])
@jwt_required()
def get_group_resources(group_id):
    user_id = int(get_jwt_identity())
    membership = GroupMember.query.filter_by(group_id=group_id, user_id=user_id).first()
    if not membership:
        return jsonify({'error': 'Not a member'}), 403

    shared = GroupResource.query.filter_by(group_id=group_id).order_by(GroupResource.shared_at.desc()).all()
    result = []
    for s in shared:
        data = {
            'id': s.id,
            'resourceId': s.resource_id,
            'sharedBy': s.shared_by,
            'sharedAt': s.shared_at.isoformat() if s.shared_at else None,
        }
        if s.resource:
            data['title'] = s.resource.title
            data['fileType'] = s.resource.file_type
            data['fileUrl'] = s.resource.file_url
        if s.sharer:
            data['sharedByName'] = s.sharer.username
        result.append(data)
    return jsonify(result)
