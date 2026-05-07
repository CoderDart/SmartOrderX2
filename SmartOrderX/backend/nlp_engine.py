from openai import OpenAI
import json
from config import settings

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=settings.openrouter_api_key,
)

# Compact system prompt to minimize token usage
_SYSTEM = (
    "You are a JSON generator for an order management system. "
    "Output ONLY valid JSON. "
    "Schema: "
    '{"intent":"create_order|update_status|add_quality_note|get_order|unknown",'
    '"entities":{"order_id":null,"part_name":null,"material":null,'
    '"quantity":null,"deadline":null,"status":null,"quality_remarks":null},'
    '"reply":"<brief friendly response>"}'
    "Status: Received, In Review, Accepted. Deadline: YYYY-MM-DD."
)


def process_message(message: str) -> dict:
    try:
        response = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[
                {"role": "system", "content": _SYSTEM},
                {"role": "user", "content": message},
            ],
            temperature=0,
            response_format={"type": "json_object"},
        )
        text = response.choices[0].message.content.strip()
        
        # Robust JSON extraction
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            json_str = text[start:end+1]
        else:
            json_str = text

        # Simple JSON repair: remove trailing commas
        import re
        json_str = re.sub(r',\s*([\]}])', r'\1', json_str)

        result = json.loads(json_str)
        result.setdefault("intent", "unknown")
        result.setdefault("entities", {})
        result.setdefault("reply", "I'm not sure how to help with that.")
        return result
    except Exception as e:
        error_msg = str(e)
        print(f"NLP Error: {error_msg}")
        
        friendly_reply = "Sorry, I couldn't process that. Please rephrase."
        if "429" in error_msg or "rate_limit" in error_msg.lower():
            friendly_reply = "AI Rate limit reached. Please wait a few seconds or check your API quota."
            
        return {
            "intent": "unknown",
            "entities": {},
            "reply": friendly_reply,
        }
