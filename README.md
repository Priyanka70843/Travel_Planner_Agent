<<<<<<< HEAD
# Travel Planner Agent — UI Preview

This repository runs a small Flask app that serves the AI Travel Planner UI.

Quick start (Windows PowerShell):

1. Create and activate a virtual environment (optional but recommended):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. (Optional) Add environment variables in a `.env` file at project root:

```
WATSONX_API_KEY=your_api_key_here
WATSONX_URL=https://eu-gb.ml.cloud.ibm.com
WATSONX_PROJECT_ID=your_project_id
WATSONX_MODEL_ID=meta-llama/llama-3-3-70b-instruct
```

4. Run the app:

```powershell
python app.py
```

5. Open your browser to `http://127.0.0.1:5000` to preview the UI.

Notes
- If you don't have real watsonx credentials, the UI will still load; generating itineraries will fail when hitting `/generate`.
- To swap remote image links for local assets, place images in `static/` and update `templates/index.html`.

If you want, I can:
- Add a local hero image and favicon.
- Tweak typography, colors, or spacing further.
- Create a small screenshot for you to review.

Tell me which option to do next.
=======
# Travel_Planner_Agent
>>>>>>> ac0245f324ac3b2fbb3a2509fd43a25905105492
