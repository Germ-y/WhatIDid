from sqlalchemy import Column, Integer, String, Float, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship 
from .database import Base

class User(Base):
    __tablename__ = "users"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

class Diary(Base):
    __tablename__ = "diaries"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, unique=False, index=True, nullable=False) 
    title = Column(String, index=True, nullable=True)
    content = Column(String, nullable=False)
    tags = Column(String, nullable=True) 
    mood_emoji = Column(String, nullable=True) 

    # AI analysis results
    sentiment = Column(String, nullable=True) 
    positivity_score = Column(Float, nullable=True) 

    # Foreign key for owner
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    owner = relationship("User") 

class Todo(Base):
    __tablename__ = "todos"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, index=True, nullable=False)
    content = Column(String, nullable=False)
    completed = Column(Boolean, default=False)

    # Foreign key for owner
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    owner = relationship("User")