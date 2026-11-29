from flask import Flask
from flask_cors import CORS

from src.config import Config
from src.extensions import db, migrate, jwt


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)

    from src.models import User, Task

    migrate.init_app(app, db)
    jwt.init_app(app)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config["CORS_ORIGINS"]
            }
        }
    )

    from src.api.health import health_bp
    from src.api.auth import auth_bp
    from src.api.tasks import tasks_bp

    app.register_blueprint(
        health_bp,
        url_prefix="/api/v1"
    )

    app.register_blueprint(
        auth_bp,
        url_prefix="/api/v1/auth"
    )

    app.register_blueprint(
        tasks_bp,
        url_prefix="/api/v1/tasks"
    )

    return app
