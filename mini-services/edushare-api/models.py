from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func

db = SQLAlchemy()

# ─── Many-to-Many association tables ───

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100))
    avatar_url = db.Column(db.String(500))
    bio = db.Column(db.Text, default='')
    role = db.Column(db.String(20), default='student')  # student, admin, moderator
    is_active = db.Column(db.Boolean, default=True)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = db.Column(db.DateTime)

    # Relationships
    resources = db.relationship('Resource', backref='uploader', lazy='dynamic')
    group_memberships = db.relationship('GroupMember', backref='user', lazy='dynamic')
    notifications = db.relationship('Notification', backref='user', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'fullName': self.full_name,
            'avatar': self.avatar_url,
            'bio': self.bio or '',
            'role': self.role,
            'isActive': self.is_active,
            'isVerified': self.is_verified,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'lastLogin': self.last_login.isoformat() if self.last_login else None,
        }


class Category(db.Model):
    __tablename__ = 'categories'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))
    color = db.Column(db.String(7))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    resources = db.relationship('Resource', backref='category', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'icon': self.icon,
            'color': self.color,
        }


class Resource(db.Model):
    __tablename__ = 'resources'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    file_url = db.Column(db.String(500), nullable=False)
    file_type = db.Column(db.String(20), nullable=False)  # pdf, ppt, doc, video, image, other
    file_size = db.Column(db.Integer)
    thumbnail_url = db.Column(db.String(500))
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    uploader_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    semester = db.Column(db.String(20))
    subject = db.Column(db.String(100))
    tags = db.Column(db.Text, default='[]')  # JSON array stored as text
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected, flagged
    download_count = db.Column(db.Integer, default=0)
    view_count = db.Column(db.Integer, default=0)
    rating_avg = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    ratings = db.relationship('Rating', backref='resource', lazy='dynamic')
    saved_by = db.relationship('SavedResource', backref='resource', lazy='dynamic')
    downloads = db.relationship('Download', backref='resource', lazy='dynamic')

    def to_dict(self, include_uploader=True):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'fileUrl': self.file_url,
            'fileType': self.file_type,
            'fileSize': self.file_size,
            'thumbnailUrl': self.thumbnail_url,
            'categoryId': self.category_id,
            'uploaderId': self.uploader_id,
            'semester': self.semester,
            'subject': self.subject,
            'tags': self.tags,
            'status': self.status,
            'downloadCount': self.download_count,
            'viewCount': self.view_count,
            'ratingAvg': round(self.rating_avg, 1) if self.rating_avg else 0.0,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }
        if include_uploader and self.uploader:
            data['uploaderName'] = self.uploader.username
            data['uploaderAvatar'] = self.uploader.avatar_url
        if self.category:
            data['categoryName'] = self.category.name
            data['categoryColor'] = self.category.color
        return data


class Rating(db.Model):
    __tablename__ = 'ratings'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    review = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (db.UniqueConstraint('resource_id', 'user_id'),)

    def to_dict(self):
        return {
            'id': self.id,
            'resourceId': self.resource_id,
            'userId': self.user_id,
            'rating': self.rating,
            'review': self.review,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }


class SavedResource(db.Model):
    __tablename__ = 'saved_resources'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    folder_name = db.Column(db.String(100), default='Default')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (db.UniqueConstraint('user_id', 'resource_id'),)

    def to_dict(self):
        data = {
            'id': self.id,
            'resourceId': self.resource_id,
            'folderName': self.folder_name,
            'savedAt': self.created_at.isoformat() if self.created_at else None,
        }
        if self.resource:
            data.update(self.resource.to_dict())
        return data


class Download(db.Model):
    __tablename__ = 'downloads'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    downloaded_at = db.Column(db.DateTime, default=datetime.utcnow)


class StudyGroup(db.Model):
    __tablename__ = 'study_groups'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    is_private = db.Column(db.Boolean, default=False)
    invite_code = db.Column(db.String(20), unique=True)
    max_members = db.Column(db.Integer, default=50)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    creator = db.relationship('User', backref='created_groups')
    members = db.relationship('GroupMember', backref='group', lazy='dynamic')
    messages = db.relationship('GroupMessage', backref='group', lazy='dynamic')

    def to_dict(self, current_user_id=None):
        data = {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'createdBy': self.created_by,
            'isPrivate': self.is_private,
            'inviteCode': self.invite_code,
            'maxMembers': self.max_members,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }
        if self.creator:
            data['creatorName'] = self.creator.username
        member_count = self.members.count()
        data['memberCount'] = member_count
        if current_user_id:
            membership = GroupMember.query.filter_by(group_id=self.id, user_id=current_user_id).first()
            data['isMember'] = membership is not None
            data['myRole'] = membership.role if membership else None
        return data


class GroupMember(db.Model):
    __tablename__ = 'group_members'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, db.ForeignKey('study_groups.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    role = db.Column(db.String(20), default='member')  # admin, moderator, member
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (db.UniqueConstraint('group_id', 'user_id'),)

    def to_dict(self):
        data = {
            'id': self.id,
            'groupId': self.group_id,
            'userId': self.user_id,
            'role': self.role,
            'joinedAt': self.joined_at.isoformat() if self.joined_at else None,
        }
        if self.user:
            data['username'] = self.user.username
            data['fullName'] = self.user.full_name
            data['avatarUrl'] = self.user.avatar_url
        return data


class GroupMessage(db.Model):
    __tablename__ = 'group_messages'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, db.ForeignKey('study_groups.id'), nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    message_type = db.Column(db.String(20), default='text')  # text, file, system
    file_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    sender = db.relationship('User', backref='sent_messages')

    def to_dict(self):
        data = {
            'id': self.id,
            'groupId': self.group_id,
            'senderId': self.sender_id,
            'message': self.message,
            'messageType': self.message_type,
            'fileUrl': self.file_url,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }
        if self.sender:
            data['username'] = self.sender.username
            data['avatarUrl'] = self.sender.avatar_url
        return data


class GroupResource(db.Model):
    __tablename__ = 'group_resources'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, db.ForeignKey('study_groups.id'), nullable=False)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    shared_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    shared_at = db.Column(db.DateTime, default=datetime.utcnow)

    sharer = db.relationship('User', backref='shared_in_groups')


class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # resource_approved, resource_rejected, new_comment, group_invite, mention, system
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text)
    reference_id = db.Column(db.Integer)
    reference_type = db.Column(db.String(50))
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'title': self.title,
            'message': self.message,
            'referenceId': self.reference_id,
            'referenceType': self.reference_type,
            'isRead': self.is_read,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }


class Feedback(db.Model):
    __tablename__ = 'feedback'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    type = db.Column(db.String(20), nullable=False)  # bug, feature, content_report, general
    subject = db.Column(db.String(200))
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='open')  # open, in_progress, resolved, closed
    admin_response = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class AdminLog(db.Model):
    __tablename__ = 'admin_logs'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    admin_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    action = db.Column(db.String(100), nullable=False)
    target_type = db.Column(db.String(50))
    target_id = db.Column(db.Integer)
    details = db.Column(db.Text)  # JSON stored as text
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    admin = db.relationship('User', backref='admin_actions')

    def to_dict(self):
        return {
            'id': self.id,
            'adminId': self.admin_id,
            'adminName': self.admin.username if self.admin else None,
            'action': self.action,
            'targetType': self.target_type,
            'targetId': self.target_id,
            'details': self.details,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
        }
