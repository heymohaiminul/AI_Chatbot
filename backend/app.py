import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
     base_url="https://openrouter.ai/api/v1",
     api_key=os.getenv("OPENROUTER_API_KEY")
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: list

@app.post("/chat")
def chat(request: ChatRequest): 
 
    def generate(): 
        response = client.chat.completions.create( 
            model="openrouter/free", 
            messages=request.history, 
            stream=True 
        ) 
 
        for chunk in response: 
            content = chunk.choices[0].delta.content 
 
            if content: 
                yield content 
 
    return StreamingResponse( 
        generate(), 
        media_type="text/plain" 
    )