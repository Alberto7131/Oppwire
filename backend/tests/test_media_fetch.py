import httpx
import pytest
import respx

from oppwire.media.fetch import MAX_BYTES, MediaError, allowed, fetch_image

URL = "https://pbs.twimg.com/media/a.jpg"


@pytest.mark.parametrize("url,ok", [
    ("https://pbs.twimg.com/a.jpg", True), ("https://scontent-x.cdninstagram.com/a.jpg", True),
    ("https://scontent.xx.fbcdn.net/a.jpg", True), ("https://media.licdn.com/a", True), ("https://i.ytimg.com/vi/x/hq.jpg", True),
    ("http://pbs.twimg.com/a.jpg", False), ("https://evilcdninstagram.com/a.jpg", False),
    ("https://pbs.twimg.com.evil.test/a.jpg", False), ("https://127.0.0.1/a.jpg", False),
    ("https://pbs.twimg.com@evil.test/a.jpg", False), ("https://[::1", False),
    ("https://pbs.twimg.com:443/a.jpg", True), ("https://pbs.twimg.com:8443/a.jpg", False),
    ("https://pbs.twimg.com:99999/a.jpg", False), ("https://pbs.twimg.com:abc/a.jpg", False),
])
def test_allowed(url, ok):
    assert allowed(url) is ok


@respx.mock
async def test_fetch_returns_bytes_and_mime():
    respx.get(URL).respond(200, content=b"\xff\xd8data", headers={"content-type": "image/jpeg; charset=binary"})
    assert await fetch_image(URL) == (b"\xff\xd8data", "image/jpeg")


@respx.mock
async def test_allowed_redirect_is_followed():
    respx.get(URL).respond(302, headers={"location": "/media/b.png"})
    respx.get("https://pbs.twimg.com/media/b.png").respond(200, content=b"png", headers={"content-type": "image/png"})
    assert await fetch_image(URL) == (b"png", "image/png")


@respx.mock
async def test_redirect_to_unknown_host_is_refused():
    respx.get(URL).respond(302, headers={"location": "https://evil.test/x"})
    evil = respx.get("https://evil.test/x").respond(200)
    with pytest.raises(MediaError):
        await fetch_image(URL)
    assert not evil.called


@respx.mock
async def test_endless_redirects_are_refused():
    route = respx.get(URL).respond(302, headers={"location": URL})
    with pytest.raises(MediaError):
        await fetch_image(URL)
    assert route.call_count == 4  # the first request plus 3 redirects


@pytest.mark.parametrize("response", [
    httpx.Response(200, content=b"<html>", headers={"content-type": "text/html"}),
    httpx.Response(200, content=b"x" * (MAX_BYTES + 1), headers={"content-type": "image/jpeg"}),
    httpx.Response(403),
], ids=["html-error-page", "oversized", "http-error"])
@respx.mock
async def test_bad_responses_are_refused(response):
    respx.get(URL).mock(return_value=response)
    with pytest.raises(MediaError):
        await fetch_image(URL)


@respx.mock
async def test_network_error_is_a_media_error_without_the_url():
    respx.get(URL).mock(side_effect=httpx.ConnectTimeout("boom"))
    with pytest.raises(MediaError) as e:
        await fetch_image(URL)
    assert "twimg" not in str(e.value)
