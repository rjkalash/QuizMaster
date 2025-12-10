from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from config import Config
from app.models import db

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    Migrate(app, db)
    CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)
    jwt = JWTManager(app)

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        print(f"JWT ERROR [Invalid]: {error}")
        return {"msg": f"Invalid token: {error}"}, 422

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        print(f"JWT ERROR [Missing]: {error}")
        return {"msg": "Request does not contain an access token"}, 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        print(f"JWT ERROR [Expired]: {jwt_payload}")
        return {"msg": "Token has expired"}, 401
    
    @jwt.revoked_token_loader
    def revoked_token_callback(jwt_header, jwt_payload):
        return {"msg": "Token has been revoked"}, 401

    # Register Blueprints
    from app.routes import auth_routes, admin_routes, user_routes
    app.register_blueprint(auth_routes.bp)
    app.register_blueprint(admin_routes.bp)
    app.register_blueprint(user_routes.bp)

    return app
