from app.database.models import CropRecommendation, FertilizerRecommendation


# These Tamil recommendation strings are carried over from app.py unchanged.
QUALITY_TEXT = {
    "Low": "மண்ணின் வளம் குறைவாக உள்ளது. மண்ணின் கரிமப் பொருள் மற்றும் ஊட்டச்சத்தை மேம்படுத்த வேண்டும்.",
    "Medium": "மண்ணின் வளம் நடுத்தர நிலையில் உள்ளது. ஊட்டச்சத்து சமநிலையை பராமரிக்கவும்.",
    "High": "மண்ணின் வளம் நன்றாக உள்ளது. தற்போதைய மண் நிலையை பராமரிக்கவும்.",
}

IRRIGATION_TEXT = {
    "Low": "மண்ணில் தேவையான ஈரப்பதத்தை பராமரிக்கவும். அதிகப்படியான பாசனத்தைத் தவிர்க்கவும்.",
    "Medium": "மண் ஈரப்பதம் மற்றும் பயிரின் தேவைக்கு ஏற்ப நீரைப் பயன்படுத்தவும்.",
    "High": "மண்ணில் தேவையான ஈரப்பதத்தை மட்டும் பராமரிக்கவும். தேவையற்ற பாசனத்தைத் தவிர்க்கவும்.",
}

SUSTAINABLE_RECOMMENDATIONS = {
    "Low": {
        "sdg2": [
            "பசுந்தாள் உரம் – மண் வளத்தை மேம்படுத்த உதவும்.",
            "மண்புழு உரம் – மண்ணின் உயிரியல் வளத்தை மேம்படுத்த உதவும்.",
            "பஞ்சகவ்யம் – இயற்கை அடிப்படையிலான பயிர் மேலாண்மையில் பயன்படுத்தலாம்.",
            "உயிர் உரம் – ஊட்டச்சத்து மேலாண்மைக்கு உதவும்.",
        ],
        "sdg12": [
            "தேவைக்கேற்ப மட்டும் உரமிடுங்கள்.",
            "இயற்கை உரங்களை பயன்படுத்துங்கள்.",
            "தேவையற்ற இரசாயன உரப் பயன்பாட்டைத் தவிர்க்கவும்.",
            "நீரை சிக்கனமாக பயன்படுத்துங்கள்.",
        ],
    },
    "Medium": {
        "sdg2": [
            "பசுந்தாள் உரம் மூலம் மண் வளத்தை பராமரிக்கலாம்.",
            "மண்புழு உரம் மற்றும் மக்கிய உரம் பயன்படுத்தலாம்.",
            "பஞ்சகவ்யம் போன்ற இயற்கை உள்ளீடுகளை பயன்படுத்தலாம்.",
            "மண் ஊட்டச்சத்து தேவைக்கு ஏற்ப பயிர் மேலாண்மை செய்யுங்கள்.",
        ],
        "sdg12": [
            "மண் தேவைக்கு ஏற்ப சமநிலையான உரமிடுங்கள்.",
            "தேவைக்கு அதிகமாக உரம் பயன்படுத்த வேண்டாம்.",
            "நீர் சிக்கன பாசனத்தை பயன்படுத்துங்கள்.",
            "இயற்கை உரங்களை தேவையான அளவில் பயன்படுத்துங்கள்.",
        ],
    },
    "High": {
        "sdg2": [
            "தற்போதுள்ள மண் வளத்தை பராமரிக்கவும்.",
            "பயிர் ஊட்டச்சத்துக்களை தொடர்ந்து கண்காணிக்கவும்.",
            "தேவைக்கேற்ப பசுந்தாள் உரம் பயன்படுத்தலாம்.",
        ],
        "sdg12": [
            "தேவையற்ற உரப் பயன்பாட்டைத் தவிர்க்கவும்.",
            "இயற்கை உரங்களை தேவைக்கேற்ப மட்டும் பயன்படுத்தவும்.",
            "நீர் வீணாவதைத் தவிர்க்கவும்.",
            "மண் பரிசோதனை அடிப்படையில் உரமிடுங்கள்.",
        ],
    },
}

FERTILIZER_PLANS = {
    "Low": [
        ("Nitrogen", "Urea (46-0-0)", "48 kg/ha", "Split — week 3 and week 6", "warn"),
        ("Phosphorus", "DAP (18-46-0)", "32 kg/ha", "Basal, at transplant", "good"),
        ("Potassium", "Muriate of Potash (0-0-60)", "28 kg/ha", "Single dose, week 4", "good"),
        ("Organic matter", "Vermicompost", "2.5 t/ha", "Before land preparation", "good"),
    ],
    "Medium": [
        ("Nitrogen", "Urea (46-0-0)", "48 kg/ha", "Split — week 3 and week 6", "warn"),
        ("Phosphorus", "DAP (18-46-0)", "32 kg/ha", "Basal, at transplant", "good"),
        ("Potassium", "Muriate of Potash (0-0-60)", "28 kg/ha", "Single dose, week 4", "good"),
        ("Organic matter", "Vermicompost", "2.5 t/ha", "Before land preparation", "good"),
    ],
    "High": [
        ("Organic matter", "Compost", "As needed", "Before land preparation", "good"),
        ("Organic matter", "Farmyard Manure", "As needed", "Before sowing", "good"),
    ],
}

CROP_DETAILS = {
    "Rice": ("நெல்", "Kharif", "High", "120 days", "4.2 t/ha", "Best match for the current moisture and nutrient profile."),
    "Millets": ("சிறுதானியம்", "Rabi", "Low", "90 days", "1.8 t/ha", "Viable fallback if moisture drops below 45% for two weeks."),
    "Vegetables": ("காய்கறிகள்", "Year-round", "Medium", "75 days", "9.6 t/ha", "Needs higher potassium than the current soil provides."),
}


def assess_soil_quality(quality: str) -> dict:
    level = quality if quality in QUALITY_TEXT else "Medium"
    return {
        "summary": QUALITY_TEXT[level],
        "irrigation": IRRIGATION_TEXT[level],
        "sustainable": SUSTAINABLE_RECOMMENDATIONS[level],
    }


def crop_recommendations(prediction: dict) -> list[dict]:
    probabilities = prediction.get("crop_probabilities") or {prediction["crop"]: 1.0}
    ordered = sorted(probabilities.items(), key=lambda item: item[1], reverse=True)
    result = []
    for rank, (crop, probability) in enumerate(ordered, start=1):
        tamil, season, water, duration, expected_yield, note = CROP_DETAILS.get(
            crop, (crop, "Kharif", "Medium", "—", "—", "")
        )
        result.append({
            "name": crop,
            "tamil": tamil,
            "suitability": round(probability * 100),
            "recommended": rank == 1,
            "season": season,
            "water": water,
            "duration": duration,
            "yield": expected_yield,
            "note": note,
        })
    return result


def fertilizer_recommendations(quality: str) -> list[dict]:
    return [
        {"nutrient": nutrient, "product": product, "dose": dose, "timing": timing, "status": status}
        for nutrient, product, dose, timing, status in FERTILIZER_PLANS.get(quality, FERTILIZER_PLANS["Medium"])
    ]


def irrigation_recommendations(moisture: float | None) -> dict:
    if moisture is None:
        return {"status": "unavailable", "message": "Soil moisture reading is unavailable.", "schedule": []}
    if moisture < 45:
        status, message = "needs_water", "Moisture is below the target band; check irrigation availability."
    elif moisture > 70:
        status, message = "hold", "Moisture is above the target band; defer irrigation and recheck."
    else:
        status, message = "optimal", "Moisture is within the target band."
    return {"status": status, "message": message, "schedule": []}


def persist_fertilizer_rows(db, analysis_id: int, quality: str) -> None:
    for item in fertilizer_recommendations(quality):
        db.add(FertilizerRecommendation(analysis_id=analysis_id, **item))


def persist_crop_rows(db, analysis_id: int, prediction: dict) -> None:
    for rank, item in enumerate(crop_recommendations(prediction), start=1):
        details = {key: value for key, value in item.items() if key not in {"name", "suitability"}}
        db.add(
            CropRecommendation(
                analysis_id=analysis_id,
                crop=item["name"],
                suitability=item["suitability"],
                rank=rank,
                details=details,
            )
        )
