import google.generativeai as genai
import json
from .config import settings
from sqlalchemy.orm import Session
from . import models, schemas
import datetime
from typing import List, Optional

genai.configure(api_key=settings.gemini_api_key)
model = genai.GenerativeModel('gemini-pro')

async def analyze_sentiment(text_content: str) -> dict:
    """
    Analyzes the sentiment of a given text using the Gemini API.
    """
    if not text_content.strip():
        return {"sentiment": "Neutral", "positivity_score": 0.5}

    prompt = f"""
    Analyze the sentiment of the following Korean diary entry.
    Classify the sentiment as 'Positive', 'Negative', or 'Neutral'.
    Also, provide a positivity score from 0.0 (very negative) to 1.0 (very positive).
    Return the result as a JSON object with two keys: "sentiment" and "positivity_score".

    Do not include any other text or explanations in your response, only the JSON object.

    Diary Entry:
    ---
    {text_content}
    ---
    """

    try:
        response = await model.generate_content_async(prompt)
        
        # Clean the response to extract only the JSON part
        cleaned_response_text = response.text.strip().replace('```json', '').replace('```', '').strip()
        
        result = json.loads(cleaned_response_text)
        
        sentiment = result.get("sentiment")
        score = result.get("positivity_score")

        # Basic validation
        if sentiment not in ['Positive', 'Negative', 'Neutral'] or not isinstance(score, (int, float)):
            raise ValueError("Invalid format in AI response")

        return {"sentiment": sentiment, "positivity_score": float(score)}

    except (Exception, json.JSONDecodeError, ValueError) as e:
        print(f"Error during sentiment analysis: {e}")
        # Fallback to a neutral sentiment in case of error
        return {"sentiment": "Neutral", "positivity_score": 0.5}


# --- To-Do CRUD Operations ---

def get_todo(db: Session, todo_id: int) -> Optional[models.Todo]:
    return db.query(models.Todo).filter(models.Todo.id == todo_id).first()

def get_todos_by_date(db: Session, date: datetime.date) -> List[models.Todo]:
    return db.query(models.Todo).filter(models.Todo.date == date).all()

def get_all_todos(db: Session, skip: int = 0, limit: int = 100) -> List[models.Todo]:
    return db.query(models.Todo).offset(skip).limit(limit).all()

def create_todo(db: Session, todo: schemas.TodoCreate) -> models.Todo:
    db_todo = models.Todo(**todo.model_dump())
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

def update_todo(db: Session, db_todo: models.Todo, todo_update: schemas.TodoUpdate) -> models.Todo:
    update_data = todo_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_todo, key, value)
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

def delete_todo(db: Session, todo_id: int):
    db_todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if db_todo:
        db.delete(db_todo)
        db.commit()
    return db_todo
