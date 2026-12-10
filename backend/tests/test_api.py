from fastapi.testclient import TestClient
import pytest

from app.main import app, _requests
from app import main

client = TestClient(app)


@pytest.fixture(autouse=True)
def force_safe_mock_mode(monkeypatch):
    # Tests must never make a real provider call, even if a developer has a key in their shell.
    monkeypatch.setattr(main.settings, "openai_api_key", "")
    _requests.clear()


def streamed_text(response):
    return "".join(
        __import__("json").loads(line[6:]).get("text", "")
        for line in response.text.splitlines()
        if line.startswith("data: {")
    )


def test_health_and_public_config_do_not_expose_secrets():
    assert client.get("/health").json() == {"status": "ok"}
    config = client.get("/api/config").json()
    assert config["provider"] in ("mock", "openai")
    assert "api_key" not in str(config).lower()


def test_stream_returns_a_mock_response_without_requiring_secret():
    response = client.post("/api/chat/stream", json={"message": "Tell me about Ruvi", "mode": "recruiter"})
    assert response.status_code == 200
    assert "unpublished project in development" in streamed_text(response)
    assert "[DONE]" in response.text


def test_blank_messages_are_rejected():
    assert client.post("/api/chat/stream", json={"message": "   "}).status_code == 422


def test_message_length_is_validated():
    assert client.post("/api/chat/stream", json={"message": "x" * 4001}).status_code == 422


def test_recruiter_fallback_does_not_invent_profile_details():
    response = client.post("/api/chat/stream", json={"message": "What skills and experience?", "mode": "recruiter"})
    reply = streamed_text(response)
    assert "not yet include verified details" in reply
    assert "Python" not in reply


def test_rate_limit_rejects_excess_requests(monkeypatch):
    from app import main
    monkeypatch.setattr(main.settings, "rate_limit_requests", 1)
    main._requests.clear()
    assert client.post("/api/chat/stream", json={"message": "one"}).status_code == 200
    assert client.post("/api/chat/stream", json={"message": "two"}).status_code == 429
