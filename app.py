import os
from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv
from ibm_watsonx_ai import APIClient, Credentials
from ibm_watsonx_ai.foundation_models import ModelInference

load_dotenv()

app = Flask(__name__)

# ── watsonx.ai credentials (loaded from .env) ────────────────────────────────
WATSONX_API_KEY  = os.getenv("WATSONX_API_KEY")
WATSONX_URL      = os.getenv("WATSONX_URL", "https://eu-gb.ml.cloud.ibm.com")
WATSONX_PROJECT  = os.getenv("WATSONX_PROJECT_ID")
MODEL_ID         = os.getenv("WATSONX_MODEL_ID", "meta-llama/llama-3-3-70b-instruct")

print("API KEY:", WATSONX_API_KEY)
print("URL:", WATSONX_URL)
print("PROJECT:", WATSONX_PROJECT)
print("MODEL:", MODEL_ID)


def get_model() -> ModelInference:
    """Initialise and return a watsonx ModelInference instance."""
    credentials = Credentials(url=WATSONX_URL, api_key=WATSONX_API_KEY)
    client = APIClient(credentials=credentials)
    return ModelInference(
        model_id=MODEL_ID,
        api_client=client,
        project_id=WATSONX_PROJECT,
        params={
            "max_new_tokens": 1500,
            "temperature": 0.7,
            "top_p": 0.9,
            "repetition_penalty": 1.1,
        },
    )


def build_prompt(destination: str, start_date: str, end_date: str,
                 budget: str, travelers: str, interests: str) -> str:
    return f"""You are an expert travel planner. Create a detailed, day-by-day travel itinerary based on the following information:

Destination: {destination}
Travel Dates: {start_date} to {end_date}
Budget: {budget}
Number of Travelers: {travelers}
Interests / Preferences: {interests}

Please provide:
1. A brief destination overview
2. A detailed day-by-day itinerary
3. Recommended accommodations (with budget estimates)
4. Must-try local foods and restaurants
5. Practical travel tips specific to this destination
6. Estimated budget breakdown

Format the response in clear sections with headers. Be specific, practical, and helpful."""


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate_itinerary():
    data = request.get_json(force=True)

    required = ["destination", "startDate", "endDate", "budget", "travelers", "interests"]
    missing  = [f for f in required if not str(data.get(f) or "").strip()]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    try:
        model  = get_model()
        prompt = build_prompt(
            destination = data["destination"],
            start_date  = data["startDate"],
            end_date    = data["endDate"],
            budget      = data["budget"],
            travelers   = data["travelers"],
            interests   = data["interests"],
        )
        response   = model.generate_text(prompt=prompt)
        itinerary  = response.strip() if isinstance(response, str) else ""
        return jsonify({"itinerary": itinerary})

    except Exception as exc:
        app.logger.error("watsonx error: %s", exc)
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
