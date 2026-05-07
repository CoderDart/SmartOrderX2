from fastapi import APIRouter, HTTPException, Depends
try:
    from models import ChatMessage, OrderCreate, OrderStatusUpdate, QualityNoteCreate, OrderStatus
    from auth import get_current_user
    from database import get_user_client
    import nlp_engine
    import orders as order_routes
except ImportError:
    from .models import ChatMessage, OrderCreate, OrderStatusUpdate, QualityNoteCreate, OrderStatus
    from .auth import get_current_user
    from .database import get_user_client
    from . import nlp_engine
    from . import orders as order_routes

from datetime import datetime

router = APIRouter(prefix="/chat", tags=["chat"])

def _find_order_id(db, order_id_or_number):
    """Helper to resolve order_number (SOX-...) to internal UUID."""
    if not order_id_or_number:
        return None
    try:
        # Check if it's already a UUID
        from uuid import UUID
        UUID(str(order_id_or_number))
        return order_id_or_number
    except ValueError:
        # It's likely an order number (SOX-...)
        res = db.table("orders").select("id").eq("order_number", order_id_or_number).execute()
        if res.data and len(res.data) > 0:
            return res.data[0]["id"]
    return order_id_or_number

@router.post("")
async def chat(body: ChatMessage, auth=Depends(get_current_user)):
    nlp = nlp_engine.process_message(body.message)
    intent = nlp.get("intent", "unknown")
    entities = nlp.get("entities", {})
    reply = nlp.get("reply", "")
    action_result = None

    db = get_user_client(None)

    try:
        if intent == "create_order":
            deadline = None
            if entities.get("deadline"):
                try:
                    from datetime import date
                    deadline = date.fromisoformat(entities["deadline"])
                except Exception:
                    pass
            order_body = OrderCreate(
                part_name=entities.get("part_name") or "Unnamed Part",
                material=entities.get("material"),
                quantity=entities.get("quantity"),
                deadline=deadline,
            )
            action_result = await order_routes.create_order(order_body, auth)

        elif intent == "update_status":
            raw_id = entities.get("order_id")
            status_val = entities.get("status")
            if not raw_id or not status_val:
                reply = "Please provide both the order ID and the new status."
            else:
                real_id = _find_order_id(db, raw_id)
                # Map string to Enum case-insensitively
                enum_val = None
                for s in OrderStatus:
                    if s.value.lower() == status_val.lower():
                        enum_val = s
                        break
                
                if not enum_val:
                    reply = f"Invalid status: {status_val}. Try: Received, In Review, or Accepted."
                else:
                    status_body = OrderStatusUpdate(status=enum_val)
                    action_result = await order_routes.update_status(real_id, status_body, auth)

        elif intent == "add_quality_note":
            raw_id = entities.get("order_id")
            note = entities.get("quality_remarks")
            if not raw_id or not note:
                reply = "Please provide the order ID and the quality note."
            else:
                real_id = _find_order_id(db, raw_id)
                note_body = QualityNoteCreate(note=note)
                action_result = await order_routes.add_quality_note(real_id, note_body, auth)

        elif intent == "get_order":
            raw_id = entities.get("order_id")
            if raw_id:
                real_id = _find_order_id(db, raw_id)
                action_result = await order_routes.get_order(real_id, auth)

    except HTTPException as e:
        reply = f"Action failed: {e.detail}"
    except Exception as e:
        reply = f"Something went wrong: {str(e)}"

    return {
        "reply": reply,
        "intent": intent,
        "entities": entities,
        "data": action_result,
        "timestamp": datetime.utcnow().isoformat(),
    }
