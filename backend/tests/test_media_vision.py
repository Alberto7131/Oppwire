import base64
import json

import httpx
import httpx2
import pytest
import respx

from test_provider_http import SdkStub
from oppwire.llm.base import IMAGE_PROMPT, NotAuthenticated, ProviderError
from oppwire.llm.claude_cli import ClaudeCodeCLIProvider
from oppwire.llm.ollama import OllamaProvider
from oppwire.llm.openai_compat import OpenAICompatibleProvider

B64 = base64.b64encode(b"img").decode()


def openai():
    return OpenAICompatibleProvider(base_url="https://llm.test/v1", api_key="k", model="m")


@respx.mock
async def test_openai_sends_the_image_and_returns_the_text():
    route = respx.post("https://llm.test/v1/chat/completions").respond(200, json={"choices": [{"message": {"content": " Apply by Friday \n"}}]})
    assert await openai().read_image(b"img", "image/png") == "Apply by Friday"
    content = json.loads(route.calls[0].request.content)["messages"][0]["content"]
    assert content == [{"type": "text", "text": IMAGE_PROMPT},
                       {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{B64}"}}]


@respx.mock
async def test_openai_401_raises_not_authenticated():
    respx.post("https://llm.test/v1/chat/completions").respond(401)
    with pytest.raises(NotAuthenticated):
        await openai().read_image(b"img", "image/png")


@respx.mock
async def test_ollama_sends_the_image_without_a_format():
    route = respx.post("http://127.0.0.1:11434/api/chat").respond(200, json={"message": {"content": "Hello\n"}})
    assert await OllamaProvider().read_image(b"img", "image/png") == "Hello"
    body = json.loads(route.calls[0].request.content)
    assert body["messages"] == [{"role": "user", "content": IMAGE_PROMPT, "images": [B64]}]
    assert "format" not in body and body["options"]["num_predict"] == 1024


@respx.mock
async def test_ollama_unreachable_is_a_provider_error():
    respx.post("http://127.0.0.1:11434/api/chat").mock(side_effect=httpx.ConnectError("no"))
    with pytest.raises(ProviderError):
        await OllamaProvider().read_image(b"img", "image/png")


async def test_anthropic_sends_the_image_and_returns_the_text():
    stub = SdkStub()  # the SDK's httpx2 is invisible to respx
    stub.on("POST", "/v1/messages", httpx2.Response(200, json={
        "id": "m", "type": "message", "role": "assistant", "model": "x", "stop_reason": "end_turn", "stop_sequence": None,
        "content": [{"type": "text", "text": "Meetup Friday"}], "usage": {"input_tokens": 1, "output_tokens": 1}}))
    assert await stub.provider().read_image(b"img", "image/png") == "Meetup Friday"
    body = json.loads(stub.calls[0].content)
    assert body["max_tokens"] == 1024
    assert body["messages"][0]["content"] == [
        {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": B64}},
        {"type": "text", "text": IMAGE_PROMPT}]


def test_claude_cli_cannot_read_images():
    assert not hasattr(ClaudeCodeCLIProvider(), "read_image")
