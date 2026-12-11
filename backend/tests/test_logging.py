import logging

from conftest import make_post
from oppwire.logging_setup import JsonFormatter


def test_no_post_text_or_tokens_in_logs(client, admin, caplog, device_token):
    caplog.set_level(logging.DEBUG)
    secret_text = "SECRET-POST-BODY-xyz"
    client.post("/ingest", json={"posts": [make_post(1, text=secret_text)]},
                headers={"Authorization": f"Bearer {device_token}"})
    client.get("/admin/posts", params={"q": secret_text}, headers=admin)
    client.post("/pair", json={"code": "000000", "device_name": "x"})
    fmt = JsonFormatter()
    blob = "\n".join(fmt.format(r) for r in caplog.records if r.name.startswith("oppwire"))
    assert "oppwire.http" in blob
    for secret in (secret_text, device_token, "test-admin-token"):
        assert secret not in blob
