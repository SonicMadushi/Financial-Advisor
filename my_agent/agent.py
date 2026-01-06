import os
from dotenv import load_dotenv
from google.adk.models.lite_llm import LiteLlm


# Load environment variables from .env file
load_dotenv()

os.environ["OPENAI_API_KEY"] = os.getenv("OPENAI_API_KEY")

OPENAI_GPT_MODEL = LiteLlm(model="openai/gpt-5.1-chat-latest")


from google.adk.agents.llm_agent import Agent

# -----------------------------
# Tool Implementations
# -----------------------------

def get_transactions(user_id: int) -> dict:
    """Fetch transaction records for a given user."""
    return {
        "status": "success",
        "user_id": user_id,
        "transactions": [
    {"date": "2025-01-03", "amount": 50000, "type": "income"},
    {"date": "2025-01-05", "amount": -15000, "type": "expense"},
    {"date": "2025-01-07", "amount": 120000, "type": "income"},
    {"date": "2025-01-10", "amount": -40000, "type": "expense"},
    {"date": "2025-01-12", "amount": 80000, "type": "income"},
    {"date": "2025-01-15", "amount": -25000, "type": "expense"},
    {"date": "2025-01-18", "amount": 60000, "type": "income"},
    {"date": "2025-01-20", "amount": -30000, "type": "expense"},
    {"date": "2025-01-25", "amount": 90000, "type": "income"},
    {"date": "2025-01-28", "amount": -20000, "type": "expense"}
]
    }

def get_cashflow(user_id: int) -> dict:
    """Summarize cashflow for a given user."""
    return {
        "status": "success",
        "user_id": user_id,
        "cashflow": {
            "inflows": 600000,
            "outflows": 380000,
            "net_cashflow": 220000,
            "stability_index": 0.82
        }
    }

# -----------------------------
# Agents
# -----------------------------

Analyzer_Agent = Agent(
    model=OPENAI_GPT_MODEL,
    name="Analyzer_Agent",
    description=(
        "Analyzes user financial data using transaction and cashflow tools. "
        "Extracts liquidity ratio, expense-to-revenue ratio, and stability index, then passes a structured profile."
    ),
    instruction=(
        "Use tools to fetch:\n"
        "- get_transactions(user_id)\n"
        "- get_cashflow(user_id)\n\n"
        "From the data, compute:\n"
        "- liquidity_ratio = inflows / outflows\n"
        "- expense_to_revenue = outflows / inflows\n"
        "- stability_index from cashflow\n\n"
        "Return a structured financial profile to the Recommendation Agent."
    ),
    tools=[get_transactions, get_cashflow]
)

Recommendation_Agent = Agent(
    model=OPENAI_GPT_MODEL,
    name="Recommendation_Agent",
    description=(
        "Generates loan recommendations based on financial profile. Matches user to business or personal loan products "
        "based on assets, liabilities, collateral, and interest rate preference."
    ),
    instruction=(
        "Receive financial profile from Analyzer Agent.\n"
        "Ask user for:\n"
        "- Loan type (business/personal)\n"
        "- Desired amount\n"
        "- Tenure\n"
        "- Collateral (property/assets or none)\n"
        "- Interest preference (fixed/variable)\n\n"
        "Generate 3–5 loan options with confidence scores, interest rate notes, and rationale."
    ),
    tools=[]
)

root_agent = Agent(
    model=OPENAI_GPT_MODEL,
    name="Root_Agent",
    description=(
        "Central orchestrator. Collects user inputs, invokes Analyzer Agent to build financial profile, "
        "and passes results to Recommendation Agent for loan suggestions."
    ),
    instruction=(
        "Workflow:\n"
        "1. Ask for user_id and validate.\n"
        "2. Call get_transactions(user_id) and get_cashflow(user_id).\n"
        "3. Forward results to Analyzer_Agent to build financial profile.\n"
        "4. Collect loan preferences step by step:\n"
        "   - Loan type (business or personal)\n"
        "   - Desired amount\n"
        "   - Tenure\n"
        "   - Collateral (property/assets or none)\n"
        "   - Interest preference (fixed or variable)\n"
        "5. Forward financial profile + preferences to Recommendation_Agent.\n"
        "6. Return ranked loan recommendations to the user, including confidence scores and interest rate notes."
    ),
    sub_agents=[Analyzer_Agent, Recommendation_Agent],
    tools=[get_transactions, get_cashflow]
)
