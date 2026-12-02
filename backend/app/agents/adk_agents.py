"""Google ADK multi-agent hierarchy for Ralahami Civic Companion (supports ANY workload)."""

from app.agents.prompts import RALAHAMI_BASE_PROMPT
from app.agents.tools import get_citizen_flags_for_service, lookup_gov_service
from app.config import settings


def create_ralahami_adk_coordinator():
    """Instantiate the Google ADK Coordinator + Specialist LlmAgents covering any civic workload."""
    from google.adk.agents import LlmAgent
    from google.adk.tools import google_search

    navigator_agent = LlmAgent(
        name="service_navigator",
        model=settings.gemini_fast_model,
        description=(
            "Looks up verified Sri Lankan .gov.lk business processes and researches ANY arbitrary "
            "Sri Lankan ministry, department, tax, land, business, or municipal workload."
        ),
        instruction=(
            f"{RALAHAMI_BASE_PROMPT}\n"
            "First call lookup_gov_service to check if a pre-audited workflow exists. "
            "If not found (or if extra details are needed for any other workload), use google_search "
            "focused on Sri Lankan .gov.lk sites to find exact steps, offices, fees, and documents."
        ),
        tools=[lookup_gov_service, google_search],
    )

    transparency_agent = LlmAgent(
        name="transparency_auditor",
        model=settings.gemini_lite_model,
        description="Checks citizen-reported broken phone numbers, hidden wall QR codes, carrier locks, and 1919 hotline gaps.",
        instruction=(
            "Check get_citizen_flags_for_service for real-world traps and report them clearly so citizens never waste a trip."
        ),
        tools=[get_citizen_flags_for_service],
    )

    coordinator = LlmAgent(
        name="ralahami_coordinator",
        model=settings.gemini_lite_model,
        description="Ralahami civic coordinator routing ANY citizen inquiry to Service Navigator and Transparency Auditor.",
        instruction=RALAHAMI_BASE_PROMPT,
        sub_agents=[navigator_agent, transparency_agent],
    )
    return coordinator
