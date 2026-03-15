from fastapi import FastAPI
from pydantic import BaseModel
import ollama
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessage(BaseModel):
    message: str

@app.post("/chat")
async def chat_ai(data: ChatMessage):

    # Stream response from Ollama (CPU-only mode) and print fragments in the FastAPI (uvicorn) terminal.
    full_reply = ""
    try:
        response_iter = ollama.chat(
            model="llama3.1:8b",
            messages=[
                {"role": "system", "content": "You are BlindSpot AI, a business strategy assistant helping founders analyze markets, risks, and growth opportunities."},
                {"role": "user", "content": data.message}
            ],
            stream=True,
            options={"num_gpu": 0},  # Force CPU mode to avoid CUDA errors on machines without a working GPU
        )

        for chunk in response_iter:
            # content comes in fragments when streaming
            fragment = chunk.message.content or ""
            print(fragment, end="", flush=True)
            full_reply += fragment

        print()  # ensure newline after streaming completes
    except Exception as e:
        # Log the error for server-side troubleshooting and return a safe message to the client.
        print("Error generating AI response:", e, flush=True)
        return {"reply": "Sorry, I couldn't generate a response right now. Please check the server logs."}

    return {"reply": full_reply}
