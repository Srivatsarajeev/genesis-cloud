import numpy as np

def generate_ai_config(tech_stack: str):
    """
    Simulates an AI engine that provides production-ready 
    Docker configurations based on the tech stack.
    """
    stack = tech_stack.lower().strip()
    
    templates = {
        "python": {
            "recommendation": "Use a slim Python base image to keep the container lightweight.",
            "generated_code": (
                "FROM python:3.9-slim\n"
                "WORKDIR /app\n"
                "COPY requirements.txt .\n"
                "RUN pip install --no-cache-dir -r requirements.txt\n"
                "COPY . .\n"
                "EXPOSE 8000\n"
                "CMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]"
            )
        },
        "react": {
            "recommendation": "Use a multi-stage build: compile with Node, then serve with Nginx for performance.",
            "generated_code": (
                "FROM node:18-alpine as build\n"
                "WORKDIR /app\n"
                "COPY package*.json ./\n"
                "RUN npm install\n"
                "COPY . .\n"
                "RUN npm run build\n\n"
                "FROM nginx:stable-alpine\n"
                "COPY --from=build /app/build /usr/share/nginx/html\n"
                "EXPOSE 80\n"
                "CMD [\"nginx\", \"-g\", \"daemon off;\"]"
            )
        },
        "node": {
            "recommendation": "Ensure you use .dockerignore to skip node_modules for faster builds.",
            "generated_code": (
                "FROM node:16-alpine\n"
                "WORKDIR /usr/src/app\n"
                "COPY package*.json ./\n"
                "RUN npm install --production\n"
                "COPY . .\n"
                "EXPOSE 8080\n"
                "CMD [\"node\", \"index.js\"]"
            )
        },
        "docker": {
            "recommendation": "For Docker-in-Docker or orchestration, ensure proper socket mounting.",
            "generated_code": (
                "version: '3.8'\n"
                "services:\n"
                "  app:\n"
                "    build: .\n"
                "    ports:\n"
                "      - '80:80'\n"
                "    restart: always"
            )
        }
    }
    
    # Return the template if found, otherwise return a generic placeholder
    return templates.get(stack, {
        "recommendation": f"AI is still learning the best patterns for {tech_stack}.",
        "generated_code": f"# General suggestion for {tech_stack}\nFROM scratch\n# Please define specific build steps."
    })


def predict_cloud_cost(users: int):
    """
    A Linear Regression model simulation using NumPy to 
    predict monthly cloud expenditure based on user traffic.
    """
    # y = mx + c 
    # Base cost (c) is $10 (servers/storage)
    # Variable cost (m) is $0.05 per user
    base_cost = 10.0
    cost_per_user = 0.05
    
    # Using numpy to handle the calculation (useful for scaling to arrays later)
    users_array = np.array([users])
    predicted_cost = base_cost + (cost_per_user * users_array)
    
    # Confidence score logic: Higher traffic leads to more variance (lower confidence)
    if users < 1000:
        confidence = 0.98
    elif users < 10000:
        confidence = 0.92
    else:
        confidence = 0.85
    
    return {
        "expected_users": int(users),
        "predicted_monthly_cost": float(round(predicted_cost[0], 2)),
        "currency": "USD",
        "confidence_score": confidence,
        "model_type": "Linear Regression"
    }