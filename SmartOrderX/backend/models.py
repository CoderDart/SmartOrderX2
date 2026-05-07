from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date
from enum import Enum


class OrderStatus(str, Enum):
    RECEIVED = "Received"
    IN_REVIEW = "In Review"
    ACCEPTED = "Accepted"
    CANCELLED = "Cancelled"


class AuthSignup(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class AuthLogin(BaseModel):
    email: EmailStr
    password: str


class OrderCreate(BaseModel):
    part_name: str
    material: Optional[str] = None
    quantity: Optional[int] = None
    deadline: Optional[date] = None


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class QualityNoteCreate(BaseModel):
    note: str


class ChatMessage(BaseModel):
    message: str
