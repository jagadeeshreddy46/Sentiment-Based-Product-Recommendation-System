from app.routers.upload import normalize_text, normalize_key


def test_normalize_text_removes_html_urls_and_control_whitespace():
    assert normalize_text("<b>Great</b> product https://example.com\n today") == "Great product today"


def test_normalize_key_is_case_insensitive():
    assert normalize_key("  Pulse   Headphones ") == "pulse headphones"
