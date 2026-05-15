from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from models import db
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, origins='*', supports_credentials=True)
    JWTManager(app)
    db.init_app(app)

    # Ensure upload directories exist
    for subdir in ['documents', 'avatars', 'thumbnails']:
        path = os.path.join(app.config['UPLOAD_FOLDER'], subdir)
        os.makedirs(path, exist_ok=True)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.resources import resources_bp
    from routes.groups import groups_bp
    from routes.admin import admin_bp
    from routes.users import users_bp
    from routes.notifications import notifications_bp
    from routes.ai import ai_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(resources_bp, url_prefix='/api/resources')
    app.register_blueprint(groups_bp, url_prefix='/api/groups')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')

    @app.route('/api/health')
    def health():
        return {'status': 'OK', 'service': 'edushare-api', 'version': '2.0'}

    with app.app_context():
        db.create_all()
        seed_database()

    return app


def seed_database():
    """Seed the database with initial data"""
    from models import User, Category

    # Check if already seeded
    if User.query.filter_by(username='admin').first():
        return

    # Create admin user
    import bcrypt
    password_hash = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt(12)).decode('utf-8')
    admin = User(
        username='admin',
        email='admin@edushare.com',
        password_hash=password_hash,
        full_name='System Administrator',
        role='admin',
        is_active=True,
        is_verified=True
    )
    db.session.add(admin)

    # Create demo user
    demo_hash = bcrypt.hashpw('demo123'.encode('utf-8'), bcrypt.gensalt(12)).decode('utf-8')
    demo = User(
        username='demo_student',
        email='demo@edushare.com',
        password_hash=demo_hash,
        full_name='Demo Student',
        role='student',
        is_active=True,
        is_verified=True
    )
    db.session.add(demo)

    # Create categories
    categories_data = [
        ('Computer Science', 'Programming, algorithms, and computing', '💻', '#3B82F6'),
        ('Mathematics', 'Calculus, algebra, and statistics', '📐', '#EF4444'),
        ('Physics', 'Mechanics, electromagnetism, and quantum', '⚛️', '#10B981'),
        ('Chemistry', 'Organic, inorganic, and physical chemistry', '⚗️', '#F59E0B'),
        ('Biology', 'Genetics, ecology, and microbiology', '🧬', '#8B5CF6'),
        ('Engineering', 'Civil, mechanical, and electrical', '🔧', '#6366F1'),
        ('Literature', 'English, history, and languages', '📚', '#EC4899'),
        ('Business', 'Economics, management, and finance', '💼', '#14B8A6'),
    ]
    for name, desc, icon, color in categories_data:
        cat = Category(name=name, description=desc, icon=icon, color=color)
        db.session.add(cat)

    # Create sample resources
    from models import Resource
    import json

    resources_data = [
        ('Introduction to Python Programming', 'A comprehensive guide to Python for beginners covering variables, loops, functions, and OOP.', 'pdf', 1, 2, 'Fall 2024', 'CS101', '["python", "programming", "beginner"]'),
        ('Data Structures & Algorithms Notes', 'Complete notes on arrays, linked lists, trees, graphs, sorting algorithms with complexity analysis.', 'pdf', 1, 2, 'Spring 2024', 'CS201', '["algorithms", "data-structures", "sorting"]'),
        ('Calculus III Lecture Slides', 'Multivariable calculus covering partial derivatives, multiple integrals, and vector calculus.', 'ppt', 2, 2, 'Fall 2024', 'MATH301', '["calculus", "multivariable", "integrals"]'),
        ('Organic Chemistry Lab Manual', 'Step-by-step laboratory procedures for organic chemistry experiments with safety guidelines.', 'pdf', 4, 2, 'Spring 2024', 'CHEM201', '["organic-chemistry", "lab", "experiments"]'),
        ('Quantum Mechanics Fundamentals', 'Introduction to quantum mechanics principles, wave functions, and Schrödinger equation.', 'doc', 3, 2, 'Fall 2024', 'PHYS401', '["quantum", "mechanics", "physics"]'),
        ('Business Strategy Case Studies', 'Analysis of major business strategy case studies from Harvard Business Review.', 'pdf', 8, 2, 'Spring 2024', 'BUS301', '["business", "strategy", "case-study"]'),
        ('Machine Learning with TensorFlow', 'Hands-on tutorial for building ML models with TensorFlow and Keras.', 'pdf', 1, 2, 'Fall 2024', 'CS401', '["machine-learning", "tensorflow", "AI"]'),
        ('Digital Signal Processing', 'Signal processing fundamentals, Fourier transforms, and filter design techniques.', 'ppt', 6, 2, 'Spring 2024', 'EE301', '["signal-processing", "fourier", "filters"]'),
    ]

    for title, desc, ftype, cat_id, uploader_id, semester, subject, tags in resources_data:
        res = Resource(
            title=title,
            description=desc,
            file_url=f'/uploads/documents/sample_{title.lower().replace(" ", "_")[:20]}.{ftype}',
            file_type=ftype,
            file_size=1024 * 1024 * (1 + len(title) % 5),  # fake size
            category_id=cat_id,
            uploader_id=uploader_id,
            semester=semester,
            subject=subject,
            tags=tags,
            status='approved',
            download_count=len(title) * 7,
            view_count=len(title) * 23,
            rating_avg=3.5 + (len(title) % 15) / 10,
        )
        db.session.add(res)

    db.session.commit()
    print('✅ Database seeded successfully')


if __name__ == '__main__':
    app = create_app()
    print('🚀 EduShare API running on port 5001')
    from waitress import serve
    serve(app, host='0.0.0.0', port=5001)
