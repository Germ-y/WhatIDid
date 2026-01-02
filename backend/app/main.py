from fastapi import FastAPI, Depends, HTTPException, status, APIRouter
from fastapi.security import OAuth2PasswordRequestForm
import datetime
from typing import List
from datetime import timedelta # Added for token expiration
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, schemas, database, services, auth # Added auth

app = FastAPI()

# Create database tables
models.Base.metadata.create_all(bind=database.engine)

# CORS middleware setup
origins = ["*"]  # Allow all for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get the DB session
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
async def read_root():
    return {"message": "Welcome to the WID (Web-based Individual Diary) API"}

# --- Auth Endpoints ---
@app.post("/register/", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username already registered")
    
    try:
        hashed_password = auth.get_password_hash(user.password)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    
    db_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.settings.access_token_expire_minutes)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me/", response_model=schemas.UserResponse)
async def read_users_me(current_user: models.User = Depends(auth.get_current_active_user)):
    return current_user

# --- Diary CRUD Endpoints ---
@app.post("/diaries/", response_model=schemas.DiaryResponse, status_code=status.HTTP_201_CREATED)
async def create_diary(
    diary: schemas.DiaryCreate,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_diary_query = db.query(models.Diary).filter(
        models.Diary.date == diary.date,
        models.Diary.owner_id == current_user.id # Filter by owner
    )
    if db_diary_query.first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Diary entry for this date already exists for this user")

    # Perform AI analysis
    analysis_result = await services.analyze_sentiment(diary.content)

    # Create the diary entry with the analysis results
    db_diary = models.Diary(
        **diary.model_dump(exclude_unset=True), # Exclude owner_id from here
        owner_id=current_user.id, # Set owner
        sentiment=analysis_result["sentiment"],
        positivity_score=analysis_result["positivity_score"]
    )
    db.add(db_diary)
    db.commit()
    db.refresh(db_diary)
    return db_diary

@app.get("/diaries/", response_model=List[schemas.DiaryResponse])
def read_diaries(
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    diaries = db.query(models.Diary).filter(
        models.Diary.owner_id == current_user.id # Filter by owner
    ).order_by(models.Diary.date.desc()).offset(skip).limit(limit).all()
    return diaries

@app.get("/diaries/{diary_date}", response_model=schemas.DiaryResponse)
def read_diary_by_date(
    diary_date: datetime.date,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_diary = db.query(models.Diary).filter(
        models.Diary.date == diary_date,
        models.Diary.owner_id == current_user.id # Filter by owner
    ).first()
    if db_diary is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Diary entry not found for this user on this date")
    return db_diary

@app.put("/diaries/{diary_id}", response_model=schemas.DiaryResponse)
async def update_diary(
    diary_id: int,
    diary: schemas.DiaryUpdate,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_diary = db.query(models.Diary).filter(
        models.Diary.id == diary_id,
        models.Diary.owner_id == current_user.id # Filter by owner
    ).first()
    if db_diary is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Diary entry not found or you don't have permission")

    update_data = diary.model_dump(exclude_unset=True)

    # If content changes, re-run AI analysis
    if 'content' in update_data and update_data['content'] != db_diary.content:
        analysis_result = await services.analyze_sentiment(update_data['content'])
        db_diary.sentiment = analysis_result["sentiment"]
        db_diary.positivity_score = analysis_result["positivity_score"]

    for key, value in update_data.items():
        setattr(db_diary, key, value)
    
    db.add(db_diary)
    db.commit()
    db.refresh(db_diary)
    return db_diary

@app.delete("/diaries/{diary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_diary(
    diary_id: int,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_diary = db.query(models.Diary).filter(
        models.Diary.id == diary_id,
        models.Diary.owner_id == current_user.id # Filter by owner
    ).first()
    if db_diary is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Diary entry not found or you don't have permission")

    db.delete(db_diary)
    db.commit()
    return {"ok": True}

# --- To-Do CRUD Endpoints ---
todos_router = APIRouter(prefix="/todos", tags=["todos"])

# Modified functions below:
# In a real scenario, you'd likely create a separate services file for todos
# and pass the current_user to those services. For brevity here, directly
# modifying the endpoints.

@todos_router.post("/", response_model=schemas.TodoResponse, status_code=status.HTTP_201_CREATED)
def create_todo(
    todo: schemas.TodoCreate,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    # This calls services.create_todo, but services.py doesn't take current_user
    # So we need to modify the todo object before passing it or create it directly here
    # For simplicity, we'll create it directly here as services.py isn't user-aware yet
    db_todo = models.Todo(**todo.model_dump(exclude_unset=True), owner_id=current_user.id) # Set owner
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo


@todos_router.get("/", response_model=List[schemas.TodoResponse])
def read_all_todos(
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    todos = db.query(models.Todo).filter(
        models.Todo.owner_id == current_user.id # Filter by owner
    ).offset(skip).limit(limit).all()
    return todos

@todos_router.get("/{todo_id}", response_model=schemas.TodoResponse)
def read_todo(
    todo_id: int,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_todo = db.query(models.Todo).filter(
        models.Todo.id == todo_id,
        models.Todo.owner_id == current_user.id # Filter by owner
    ).first()
    if db_todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found or you don't have permission")
    return db_todo

@todos_router.get("/by_date/{todo_date}", response_model=List[schemas.TodoResponse])
def read_todos_by_date(
    todo_date: datetime.date,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    todos = db.query(models.Todo).filter(
        models.Todo.date == todo_date,
        models.Todo.owner_id == current_user.id # Filter by owner
    ).all()
    return todos

@todos_router.put("/{todo_id}", response_model=schemas.TodoResponse)
def update_todo(
    todo_id: int,
    todo: schemas.TodoUpdate,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_todo = db.query(models.Todo).filter(
        models.Todo.id == todo_id,
        models.Todo.owner_id == current_user.id # Filter by owner
    ).first()
    if db_todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found or you don't have permission")
    
    # This calls services.update_todo, but services.py doesn't take current_user
    # So we will update it directly here.
    update_data = todo.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_todo, key, value)
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

@todos_router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(
    todo_id: int,
    current_user: models.User = Depends(auth.get_current_active_user), # Add dependency
    db: Session = Depends(get_db)
):
    db_todo = db.query(models.Todo).filter(
        models.Todo.id == todo_id,
        models.Todo.owner_id == current_user.id # Filter by owner
    ).first()
    if db_todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found or you don't have permission")
    
    db.delete(db_todo)
    db.commit()
    return {"ok": True}

app.include_router(todos_router)


