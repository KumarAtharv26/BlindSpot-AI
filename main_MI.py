import json
import logging
import os
import re

from flask import Flask, jsonify, send_from_directory
from langchain_ollama import ChatOllama
from langchain_tavily import TavilySearch
from langchain.agents import create_agent

logging.basicConfig(level=logging.INFO)

# Configure API keys and LLM agent
os.environ["TAVILY_API_KEY"] = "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"

llm = ChatOllama(model="llama3.1:8b", temperature=0)
search_tool = TavilySearch(max_results=2)
agent = create_agent(model=llm, tools=[search_tool])

app = Flask(__name__, static_folder=".", static_url_path="")

MARKET_PROMPT = """
You are a market intelligence assistant. Using the latest available market signals and search results, return a JSON object with three fields:
- opportunity: a short market opportunity statement.
- expansion: a short statement about expansion or scaling opportunities.
- emerging_trend: a short statement about a notable emerging trend.

Respond ONLY with valid JSON (no surrounding explanation).
"""


def _extract_json(text: str) -> dict:
    """Attempt to extract a JSON object from the LLM response."""
    text = text.strip()
    # Try parsing the whole thing directly.
    try:
        return json.loads(text)
    except Exception:
        pass

    # Try to find a JSON substring inside the response.
    match = re.search(r"\{.*\}", text, flags=re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except Exception:
            pass

    # Fallback: parse line-based key/value pairs.
    result = {}
    for key in ("opportunity", "expansion", "emerging_trend"):
        regex = re.compile(rf"^{key}[:\-]\s*(.+)$", flags=re.IGNORECASE | re.MULTILINE)
        m = regex.search(text)
        if m:
            result[key] = m.group(1).strip()
    return result


def fetch_market_insights() -> dict:
    """Call the agent to generate market intelligence insights."""
    try:
        response = agent.invoke({"messages": [{"role": "user", "content": MARKET_PROMPT}]})
        content = response.get("messages", [{}])[-1].get("content", "")
        data = _extract_json(content)

        return {
            "opportunity": data.get("opportunity", "No opportunity insight available."),
            "expansion": data.get("expansion", "No expansion insight available."),
            "emerging_trend": data.get("emerging_trend", "No emerging trend insight available."),
        }
    except Exception as e:
        logging.exception("Failed to fetch market insights")
        # Return a safe fallback so the frontend can still render.
        return {
            "opportunity": "Unable to fetch opportunity insights at this time.",
            "expansion": "Unable to fetch expansion insights at this time.",
            "emerging_trend": "Unable to fetch emerging trend insights at this time.",
        }


@app.route("/")
def index():
    return send_from_directory(".", "market-intelligence.html")


@app.route("/api/market-intelligence")
def api_market_intelligence():
    return jsonify(fetch_market_insights())


if __name__ == "__main__":
    # Run a local development server. Open http://127.0.0.1:5000/ in a browser.
    app.run(host="0.0.0.0", port=5000, debug=True)
