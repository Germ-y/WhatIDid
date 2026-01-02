from pydantic import BaseModel, Field
import datetime
from typing import Optional

# Shared properties
class DiaryBase(BaseModel):
    date: datetime.date = Field(..., description="The date of the diary entry")
    title: Optional[str] = Field(None, max_length=255, description="Optional title of the diary entry")
    content: str = Field(..., description="The main content of the diary entry")
    tags: Optional[str] = Field(None, description="Comma-separated tags (e.g., '학업, 관계')")
    mood_emoji: Optional[str] = Field(None, max_length=10, description="An emoji representing the mood (e.g., '😊')")

# Properties to receive on diary creation
class DiaryCreate(DiaryBase):
    owner_id: Optional[int] = None # Will be set by the backend

# Properties to receive on diary update
class DiaryUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255, description="Optional title of the diary entry")
    content: Optional[str] = Field(None, description="The main content of the diary entry")
    tags: Optional[str] = Field(None, description="Comma-separated tags (e.g., '학업, 관계')")
    mood_emoji: Optional[str] = Field(None, max_length=10, description="An emoji representing the mood (e.g., '😊')")

# Properties to return to client (response model)
class DiaryResponse(DiaryBase):
    id: int
    owner_id: int # Added owner_id
    sentiment: Optional[str] = None
    positivity_score: Optional[float] = None

    class Config:
        from_attributes = True # for Pydantic v2 or orm_mode = True for Pydantic v1

# To-Do Schemas
class TodoBase(BaseModel):
    date: datetime.date = Field(..., description="The date of the to-do item")
    content: str = Field(..., description="The content of the to-do item")
    completed: bool = Field(False, description="Whether the to-do item is completed")

class TodoCreate(TodoBase):
    owner_id: Optional[int] = None # Will be set by the backend

class TodoUpdate(BaseModel):
    content: Optional[str] = Field(None, description="The content of the to-do item")
    completed: Optional[bool] = Field(None, description="Whether the to-do item is completed")

class TodoResponse(TodoBase):
    id: int
    owner_id: int # Added owner_id

    class Config:
        from_attributes = True

# User Schemas
class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None