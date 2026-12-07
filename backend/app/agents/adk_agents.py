"""Google ADK multi-agent hierarchy for Ralahami Civic Companion (supports ANY workload)."""

import asyncio
import uuid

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


async def research_open_world_with_adk(query: str) -> str | None:
    """Run the ADK coordinator when a workload is outside the audited files.

    Returns None immediately when no API key is configured, so the audited
    demo path never waits on a model.
    """
    if not settings.gemini_api_key:
        return None
    try:
        from google.adk.runners import Runner
        from google.adk.sessions import InMemorySessionService
        from google.genai import types

        coordinator = create_ralahami_adk_coordinator()
        session_service = InMemorySessionService()
        session_id = uuid.uuid4().hex
        await session_service.create_session(
            app_name="ralahami",
            user_id="citizen",
            session_id=session_id,
        )
        runner = Runner(
            app_name="ralahami",
            agent=coordinator,
            session_service=session_service,
        )
        message = types.Content(
            role="user",
            parts=[
                types.Part(
                    text=(
                        "A Sri Lankan citizen needs help. Call lookup_gov_service first. "
                        "If that file does not cover the workload, use google_search on official "
                        ".gov.lk pages only. Never invent a phone number or a fee. "
                        f"Workload: {query}"
                    )
                )
            ],
        )

        chunks: list[str] = []

        async def collect() -> None:
            async for event in runner.run_async(
                user_id="citizen",
                session_id=session_id,
                new_message=message,
            ):
                if not event.is_final_response():
                    continue
                content = getattr(event, "content", None)
                if not content or not content.parts:
                    continue
                for part in content.parts:
                    text = getattr(part, "text", None)
                    if text:
                        chunks.append(text)

        await asyncio.wait_for(collect(), timeout=22)
        text = "\n".join(chunks).strip()
        return text or None
    except Exception:
        return None
