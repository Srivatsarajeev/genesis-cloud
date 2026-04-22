from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ai_logic import suggest_devops_config

app = FastAPI(title="Genesis Cloud AI API")

# Enable CORS so your React frontend can talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Genesis Cloud Backend is Live"}

@app.post("/analyze-stack")
def analyze_stack(data: dict):
    # Data expected: {"tech_stack": "python"}
    stack = data.get("tech_stack", "unknown")
    result = suggest_devops_config(stack)
    return result