from app.services.ml_service import _lexicon_override, clean_text


def test_clear_positive_phrase():
    assert _lexicon_override("The design is attractive and delivery was quick and perfect.")[0] == "Positive"


def test_clear_negative_and_negation():
    assert _lexicon_override("The battery is terrible and the screen is broken.")[0] == "Negative"
    assert _lexicon_override("It is not good at all.")[0] == "Negative"


def test_mixed_feedback_is_neutral():
    assert _lexicon_override("The camera is great but the battery is terrible.")[0] == "Neutral"


def test_generic_words_removed_from_word_analysis():
    cleaned = clean_text("The product arrived after using the product. Excellent quality.")
    assert "product" not in cleaned.split()
    assert "arrived" not in cleaned.split()
    assert "excellent" in cleaned.split()


def test_real_dashboard_examples():
    assert _lexicon_override("Exactly what I needed. The ease of cleaning is dependable and convenient. Would consider buying again.")[0] == "Positive"
    assert _lexicon_override("I would recommend it because the build quality is genuinely useful.")[0] == "Positive"
    assert _lexicon_override("The product arrived late, and the thickness was disappointing.")[0] == "Negative"
    assert _lexicon_override("Packaging is good, while print quality is not.")[0] == "Neutral"
