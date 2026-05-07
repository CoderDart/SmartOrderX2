from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
try:
    from models import OrderCreate, OrderStatusUpdate, QualityNoteCreate, OrderStatus
    from database import get_user_client
    from auth import get_current_user
except ImportError:
    from .models import OrderCreate, OrderStatusUpdate, QualityNoteCreate, OrderStatus
    from .database import get_user_client
    from .auth import get_current_user

from datetime import date, datetime
import uuid
import random
import string

router = APIRouter(prefix="/orders", tags=["orders"])

def _order_number():
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"SOX-{suffix}"

@router.get("")
async def list_orders():
    db = get_user_client(None) # Use service role/admin client
    res = (
        db.table("orders")
        .select("*, quality_notes(id, note, created_at)")
        .order("created_at", desc=True)
        .execute()
    )
    return res.data

@router.get("/{order_id}")
async def get_order(order_id: str):
    db = get_user_client(None)
    res = (
        db.table("orders")
        .select("*, quality_notes(*), status_history(*)")
        .eq("id", order_id)
        .single()
        .execute()
    )
    if not res.data:
        raise HTTPException(404, "Order not found")
    return res.data

@router.post("", status_code=201)
async def create_order(body: OrderCreate, auth=Depends(get_current_user)):
    db = get_user_client(None)
    user_id = str(auth["user"].id) if auth.get("user") else None
    payload = {
        "order_number": _order_number(),
        "part_name": body.part_name,
        "material": body.material,
        "quantity": body.quantity,
        "deadline": str(body.deadline) if body.deadline else None,
        "status": OrderStatus.RECEIVED,
        "created_by": user_id,
    }
    res = db.table("orders").insert(payload).execute()
    return res.data[0]

@router.patch("/{order_id}/status")
async def update_status(order_id: str, body: OrderStatusUpdate, auth=Depends(get_current_user)):
    db = get_user_client(None)
    user_id = str(auth["user"].id) if auth.get("user") else None
    current = (
        db.table("orders")
        .select("status")
        .eq("id", order_id)
        .single()
        .execute()
    )
    if not current.data:
        raise HTTPException(404, "Order not found")

    old_status = current.data["status"]
    updated = (
        db.table("orders")
        .update({"status": body.status.value})
        .eq("id", order_id)
        .execute()
    )
    db.table("status_history").insert({
        "order_id": order_id,
        "old_status": old_status,
        "new_status": body.status.value,
        "changed_by": user_id,
    }).execute()
    return updated.data[0]

@router.post("/{order_id}/quality", status_code=201)
async def add_quality_note(order_id: str, body: QualityNoteCreate, auth=Depends(get_current_user)):
    db = get_user_client(None)
    user_id = str(auth["user"].id) if auth.get("user") else None
    res = db.table("quality_notes").insert({
        "order_id": order_id,
        "note": body.note,
        "created_by": user_id,
    }).execute()
    return res.data[0]

@router.delete("/{order_id}/cancel")
async def cancel_order(order_id: str, ref_date: Optional[date] = None):
    db = get_user_client(None)
    
    # Get order to check date
    res = db.table("orders").select("status, created_at").eq("id", order_id).single().execute()
    if not res.data:
        raise HTTPException(404, "Order not found")
    
    # Validation: Only 'Accepted' orders can be cancelled
    if res.data["status"] != OrderStatus.ACCEPTED.value:
        raise HTTPException(400, f"Cannot cancel: Only 'Accepted' orders can be cancelled (Current status: {res.data['status']})")

    # Validation: 30-day window strictly preceding ref_date
    if ref_date:
        order_created = datetime.fromisoformat(res.data["created_at"].replace("Z", "+00:00")).date()
        diff = (ref_date - order_created).days
        if diff < 0 or diff > 30:
            raise HTTPException(400, f"Cannot cancel: Order must be within 30 days preceding the reference date (Diff: {diff} days)")

    old_status = res.data["status"]
    updated = db.table("orders").update({"status": OrderStatus.CANCELLED.value}).eq("id", order_id).execute()
    
    # Log to history
    db.table("status_history").insert({
        "order_id": order_id,
        "old_status": old_status,
        "new_status": OrderStatus.CANCELLED.value,
        "changed_by": None,
    }).execute()
    
    return {"message": "Order cancelled", "order": updated.data[0]}
