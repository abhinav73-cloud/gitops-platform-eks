from datetime import date

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.extensions import db
from src.models import Task

tasks_bp = Blueprint("tasks", __name__)

ALLOWED_PRIORITIES = {"Low", "Medium", "High"}
ALLOWED_STATUSES = {"Pending", "In Progress", "Completed"}


def get_owned_task(task_id, user_id):
    return Task.query.filter_by(
        id=task_id,
        user_id=user_id
    ).first()


def validate_task_data(data, creating=False):
    errors = {}

    if creating or "title" in data:
        title = data.get("title")
        if not isinstance(title, str) or not title.strip():
            errors["title"] = "A task title is required"
        elif len(title.strip()) > 200:
            errors["title"] = "Title cannot exceed 200 characters"

    if "priority" in data:
        if data["priority"] not in ALLOWED_PRIORITIES:
            errors["priority"] = "Priority must be Low, Medium or High"

    if "status" in data:
        if data["status"] not in ALLOWED_STATUSES:
            errors["status"] = "Status must be Pending, In Progress or Completed"

    if "description" in data:
        if data["description"] is not None and not isinstance(data["description"], str):
            errors["description"] = "Description must be text"

    if "due_date" in data:
        value = data["due_date"]
        if value is not None:
            if not isinstance(value, str):
                errors["due_date"] = "Due date must use YYYY-MM-DD format"
            else:
                try:
                    date.fromisoformat(value)
                except ValueError:
                    errors["due_date"] = "Invalid due date. Use YYYY-MM-DD"

    return errors


@tasks_bp.post("")
@jwt_required()
def create_task():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required"}), 400

    errors = validate_task_data(data, creating=True)
    if errors:
        return jsonify({"errors": errors}), 400

    task = Task(
        title=data["title"].strip(),
        description=data.get("description"),
        priority=data.get("priority", "Medium"),
        status=data.get("status", "Pending"),
        due_date=(
            date.fromisoformat(data["due_date"])
            if data.get("due_date")
            else None
        ),
        user_id=user_id
    )

    db.session.add(task)
    db.session.commit()

    return jsonify({
        "message": "Task created successfully",
        "task": task.to_dict()
    }), 201


@tasks_bp.get("")
@jwt_required()
def get_tasks():
    user_id = int(get_jwt_identity())

    query = Task.query.filter_by(user_id=user_id)

    status = request.args.get("status")
    priority = request.args.get("priority")

    if status:
        if status not in ALLOWED_STATUSES:
            return jsonify({"error": "Invalid status filter"}), 400
        query = query.filter_by(status=status)

    if priority:
        if priority not in ALLOWED_PRIORITIES:
            return jsonify({"error": "Invalid priority filter"}), 400
        query = query.filter_by(priority=priority)

    tasks = query.order_by(Task.created_at.desc()).all()

    return jsonify({
        "count": len(tasks),
        "tasks": [task.to_dict() for task in tasks]
    }), 200


@tasks_bp.get("/stats")
@jwt_required()
def task_stats():
    user_id = int(get_jwt_identity())
    tasks = Task.query.filter_by(user_id=user_id).all()
    today = date.today()

    completed = sum(task.status == "Completed" for task in tasks)
    pending = sum(task.status == "Pending" for task in tasks)
    in_progress = sum(task.status == "In Progress" for task in tasks)
    overdue = sum(
        task.due_date is not None
        and task.due_date < today
        and task.status != "Completed"
        for task in tasks
    )

    return jsonify({
        "total": len(tasks),
        "completed": completed,
        "pending": pending,
        "in_progress": in_progress,
        "overdue": overdue
    }), 200


@tasks_bp.patch("/<int:task_id>")
@jwt_required()
def update_task(task_id):
    user_id = int(get_jwt_identity())
    task = get_owned_task(task_id, user_id)

    if not task:
        return jsonify({"error": "Task not found"}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data:
        return jsonify({"error": "A non-empty JSON object is required"}), 400

    errors = validate_task_data(data)
    if errors:
        return jsonify({"errors": errors}), 400

    if "title" in data:
        task.title = data["title"].strip()

    if "description" in data:
        task.description = data["description"]

    if "priority" in data:
        task.priority = data["priority"]

    if "status" in data:
        task.status = data["status"]

    if "due_date" in data:
        task.due_date = (
            date.fromisoformat(data["due_date"])
            if data["due_date"]
            else None
        )

    db.session.commit()

    return jsonify({
        "message": "Task updated successfully",
        "task": task.to_dict()
    }), 200


@tasks_bp.delete("/<int:task_id>")
@jwt_required()
def delete_task(task_id):
    user_id = int(get_jwt_identity())
    task = get_owned_task(task_id, user_id)

    if not task:
        return jsonify({"error": "Task not found"}), 404

    db.session.delete(task)
    db.session.commit()

    return jsonify({
        "message": "Task deleted successfully"
    }), 200
