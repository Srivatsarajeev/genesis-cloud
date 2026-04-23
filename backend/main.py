from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
import uvicorn
import psutil
import motor.motor_asyncio # type: ignore
import os
import auth
from ai_logic import generate_ai_config, predict_cloud_cost

app = FastAPI(title="Genesis Cloud Enterprise")

# MongoDB Connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client.genesis_db

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class StackRequest(BaseModel):
    tech_stack: str

class CostRequest(BaseModel):
    users: int

class UserCreate(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = auth.decode_access_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = await db.users.find_one({"username": payload.get("sub")})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@app.post("/register", response_model=Token)
async def register(user: UserCreate):
    existing = await db.users.find_one({"username": user.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = auth.get_password_hash(user.password)
    await db.users.insert_one({"username": user.username, "hashed_password": hashed_password})
    token = auth.create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await db.users.find_one({"username": form_data.username})
    if not user or not auth.verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    token = auth.create_access_token({"sub": user["username"]})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/system-health")
async def get_system_health():
    return {
        "cpu_usage": psutil.cpu_percent(interval=1),
        "ram_usage": psutil.virtual_memory().percent
    }

@app.post("/analyze-stack")
async def analyze_stack(request: StackRequest, current_user: dict = Depends(get_current_user)):
    result = generate_ai_config(request.tech_stack)
    # REAL WORLD: Save to database
    await db.history.insert_one({"user": current_user["username"], "type": "config", "input": request.tech_stack, "output": result})
    return result

@app.post("/predict-cost")
async def get_cost_prediction(request: CostRequest, current_user: dict = Depends(get_current_user)):
    result = predict_cloud_cost(request.users)
    # REAL WORLD: Save to database
    await db.history.insert_one({"user": current_user["username"], "type": "cost", "input": request.users, "output": result})
    return result

@app.get("/history")
async def get_history(current_user: dict = Depends(get_current_user)):
    # REAL WORLD: Fetch last 5 activities for user
    cursor = db.history.find({"user": current_user["username"]}).sort("_id", -1).limit(5)
    history = []
    async for document in cursor:
        document["_id"] = str(document["_id"])
        history.append(document)
    return history

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)