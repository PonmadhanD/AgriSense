import streamlit as st
import requests
import joblib
import numpy as np
import pandas as pd
from datetime import datetime

# ============================================================
# PAGE CONFIG
# ============================================================

st.set_page_config(
    page_title="Smart Soil & Crop Advisor",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# ============================================================
# PROFESSIONAL LIGHT UI
# ============================================================

st.markdown("""
<style>
html, body, [class*="css"] {
    font-family: Arial, sans-serif;
}

.stApp {
    background: #f4f7f5;
    color: #17231d;
}

.block-container {
    max-width: 1400px;
    padding-top: 35px;
    padding-bottom: 50px;
}

/* Remove unnecessary Streamlit top space */
header[data-testid="stHeader"] {
    background: transparent;
}

/* ============================================================
   HERO
   ============================================================ */

.hero {
    background: linear-gradient(135deg, #126b3f, #1c9a59);
    border-radius: 20px;
    padding: 32px 38px;
    margin-bottom: 24px;
    box-shadow: 0 8px 25px rgba(18,107,63,0.15);
}

.hero-title {
    color: #ffffff !important;
    font-size: 38px;
    font-weight: 800;
    margin: 0;
}

.hero-subtitle {
    color: #eafff1 !important;
    font-size: 16px;
    margin-top: 8px;
}

/* ============================================================
   STATUS
   ============================================================ */

.status-box {
    background: #ffffff;
    border: 1px solid #dbe7df;
    border-radius: 14px;
    padding: 16px 20px;
    margin-bottom: 28px;
    color: #1d3a2a !important;
    box-shadow: 0 3px 12px rgba(0,0,0,0.04);
}

.status-title {
    color: #16844a !important;
    font-weight: 700;
    font-size: 15px;
}

.status-text {
    color: #52665a !important;
    font-size: 14px;
    margin-top: 4px;
}

/* ============================================================
   SECTION HEADINGS
   ============================================================ */

.section-title {
    color: #174d32 !important;
    font-size: 24px;
    font-weight: 800;
    margin-top: 28px;
    margin-bottom: 16px;
}

/* ============================================================
   ANALYZE BUTTON
   ============================================================ */

div.stButton > button {
    width: 100%;
    height: 52px;
    border-radius: 12px;
    border: none;
    background: #16844a;
    color: white !important;
    font-size: 16px;
    font-weight: 700;
    box-shadow: 0 5px 15px rgba(22,132,74,0.20);
}

div.stButton > button:hover {
    background: #0f6b3a;
    color: white !important;
    border: none;
}

/* ============================================================
   SENSOR CARDS
   ============================================================ */

.sensor-card {
    background: #ffffff;
    border: 1px solid #e1e9e4;
    border-radius: 16px;
    padding: 22px 15px;
    text-align: center;
    min-height: 145px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.05);
}

.sensor-icon {
    font-size: 25px;
    margin-bottom: 7px;
}

.sensor-name {
    color: #64756b !important;
    font-size: 14px;
    font-weight: 600;
}

.sensor-value {
    color: #16844a !important;
    font-size: 30px;
    font-weight: 800;
    margin-top: 7px;
}

.sensor-unit {
    color: #8a9890 !important;
    font-size: 12px;
    margin-top: 3px;
}

/* ============================================================
   RESULT CARDS
   ============================================================ */

.result-card {
    background: #ffffff;
    border: 1px solid #dfe8e2;
    border-radius: 18px;
    padding: 25px;
    min-height: 190px;
    box-shadow: 0 5px 18px rgba(0,0,0,0.05);
}

.result-label {
    color: #66766c !important;
    font-size: 14px;
    font-weight: 600;
}

.quality-result {
    color: #16844a !important;
    font-size: 32px;
    font-weight: 800;
    margin-top: 8px;
}

.crop-result {
    color: #16844a !important;
    font-size: 32px;
    font-weight: 800;
    margin-top: 8px;
}

.result-description {
    color: #526158 !important;
    font-size: 14px;
    line-height: 1.6;
    margin-top: 10px;
}

/* ============================================================
   ACTION CARDS
   ============================================================ */

.action-card {
    background: #ffffff;
    border-left: 5px solid #16844a;
    border-radius: 14px;
    padding: 22px;
    min-height: 190px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.action-title {
    color: #174d32 !important;
    font-size: 18px;
    font-weight: 750;
    margin-bottom: 12px;
}

.action-content {
    color: #526158 !important;
    font-size: 14px;
    line-height: 1.9;
}

/* ============================================================
   SDG CARDS
   ============================================================ */

.sdg-card {
    background: #ffffff;
    border: 1px solid #dfe8e2;
    border-radius: 17px;
    padding: 25px;
    min-height: 255px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.05);
}

.sdg-title {
    color: #174d32 !important;
    font-size: 20px;
    font-weight: 800;
    margin-bottom: 10px;
}

.sdg-text {
    color: #526158 !important;
    font-size: 14px;
    line-height: 1.8;
}

/* ============================================================
   SUMMARY
   ============================================================ */

.summary-box {
    background: #ffffff;
    border-radius: 16px;
    border: 1px solid #dfe8e2;
    padding: 20px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

/* ============================================================
   DATAFRAME
   ============================================================ */

[data-testid="stDataFrame"] {
    border-radius: 12px;
    overflow: hidden;
}

/* ============================================================
   ALERT / INFO TEXT
   ============================================================ */

div[data-testid="stAlert"] {
    border-radius: 12px;
}

/* ============================================================
   FOOTER
   ============================================================ */

.footer {
    text-align: center;
    color: #7b8a81 !important;
    font-size: 13px;
    padding: 35px 10px 10px;
    line-height: 1.7;
}

</style>
""", unsafe_allow_html=True)


# ============================================================
# BLYNK TOKEN
# ============================================================

TOKEN = "A0EpZfCLKJKpwm2I441deeWe6bCoAD3r"


# ============================================================
# LOAD MODELS
# ============================================================

quality_model = joblib.load("quality_model.pkl")
crop_model = joblib.load("crop_model.pkl")
scaler = joblib.load("scaler.pkl")
le_quality = joblib.load("le_quality.pkl")
le_crop = joblib.load("le_crop.pkl")


# ============================================================
# FETCH BLYNK VALUE
# ============================================================

def fetch_value(pin):

    url = f"https://blynk.cloud/external/api/get?token={TOKEN}&{pin}"

    try:

        response = requests.get(url, timeout=10)

        print(
            f"Blynk {pin}: "
            f"Status={response.status_code}, "
            f"Response={response.text}"
        )

        if response.status_code == 200:

            value = response.text.strip()

            try:
                return float(value)

            except ValueError:

                st.warning(
                    f"Blynk returned non-numeric value for {pin}: {value}"
                )

                return 0.0

        else:

            st.warning(
                f"Blynk error for {pin}: HTTP {response.status_code}"
            )

            return 0.0

    except Exception as e:

        st.error(f"Unable to read {pin} from Blynk: {e}")

        return 0.0


# ============================================================
# RECOMMENDATION
# ============================================================

def get_recommendation(soil_quality):

    if soil_quality == "Low":

        suggestion = (
            "மண்ணின் வளம் குறைவாக உள்ளது. "
            "மண்ணின் கரிமப் பொருள் மற்றும் ஊட்டச்சத்தை மேம்படுத்த வேண்டும்."
        )

        fertilizer = (
            "🌿 பசுந்தாள் உரம் (Green Manure)<br>"
            "🪱 மண்புழு உரம் (Vermicompost)<br>"
            "🐄 தொழு உரம் (Farmyard Manure)<br>"
            "🌱 பஞ்சகவ்யம் (Panchagavya)<br>"
            "🦠 உயிர் உரம் (Bio-fertilizer)"
        )

        irrigation = (
            "மண்ணில் தேவையான ஈரப்பதத்தை பராமரிக்கவும். "
            "அதிகப்படியான பாசனத்தைத் தவிர்க்கவும்."
        )

    elif soil_quality == "Medium":

        suggestion = (
            "மண்ணின் வளம் நடுத்தர நிலையில் உள்ளது. "
            "ஊட்டச்சத்து சமநிலையை பராமரிக்கவும்."
        )

        fertilizer = (
            "🌿 சமநிலையான NPK (Balanced NPK)<br>"
            "🌱 மக்கிய உரம் (Compost)<br>"
            "🪱 மண்புழு உரம் (Vermicompost)<br>"
            "🌱 பஞ்சகவ்யம் (Panchagavya)<br>"
            "🦠 உயிர் உரம் (Bio-fertilizer)"
        )

        irrigation = (
            "மண் ஈரப்பதம் மற்றும் பயிரின் தேவைக்கு ஏற்ப நீரைப் பயன்படுத்தவும்."
        )

    else:

        suggestion = (
            "மண்ணின் வளம் நன்றாக உள்ளது. "
            "தற்போதைய மண் நிலையை பராமரிக்கவும்."
        )

        fertilizer = (
            "🌱 மக்கிய உரம் (Compost) – தேவைக்கேற்ப<br>"
            "🐄 தொழு உரம் (Farmyard Manure) – தேவைக்கேற்ப<br>"
            "⚠️ தேவையற்ற இரசாயன உரத்தைத் தவிர்க்கவும்"
        )

        irrigation = (
            "மண்ணில் தேவையான ஈரப்பதத்தை மட்டும் பராமரிக்கவும். "
            "தேவையற்ற பாசனத்தைத் தவிர்க்கவும்."
        )

    return suggestion, fertilizer, irrigation


# ============================================================
# SDG RECOMMENDATIONS
# ============================================================

def get_sdg_recommendation(soil_quality):

    if soil_quality == "Low":

        sdg2 = [
            "பசுந்தாள் உரம் – மண் வளத்தை மேம்படுத்த உதவும்.",
            "மண்புழு உரம் – மண்ணின் உயிரியல் வளத்தை மேம்படுத்த உதவும்.",
            "பஞ்சகவ்யம் – இயற்கை அடிப்படையிலான பயிர் மேலாண்மையில் பயன்படுத்தலாம்.",
            "உயிர் உரம் – ஊட்டச்சத்து மேலாண்மைக்கு உதவும்."
        ]

        sdg12 = [
            "தேவைக்கேற்ப மட்டும் உரமிடுங்கள்.",
            "இயற்கை உரங்களை பயன்படுத்துங்கள்.",
            "தேவையற்ற இரசாயன உரப் பயன்பாட்டைத் தவிர்க்கவும்.",
            "நீரை சிக்கனமாக பயன்படுத்துங்கள்."
        ]

    elif soil_quality == "Medium":

        sdg2 = [
            "பசுந்தாள் உரம் மூலம் மண் வளத்தை பராமரிக்கலாம்.",
            "மண்புழு உரம் மற்றும் மக்கிய உரம் பயன்படுத்தலாம்.",
            "பஞ்சகவ்யம் போன்ற இயற்கை உள்ளீடுகளை பயன்படுத்தலாம்.",
            "மண் ஊட்டச்சத்து தேவைக்கு ஏற்ப பயிர் மேலாண்மை செய்யுங்கள்."
        ]

        sdg12 = [
            "மண் தேவைக்கு ஏற்ப சமநிலையான உரமிடுங்கள்.",
            "தேவைக்கு அதிகமாக உரம் பயன்படுத்த வேண்டாம்.",
            "நீர் சிக்கன பாசனத்தை பயன்படுத்துங்கள்.",
            "இயற்கை உரங்களை தேவையான அளவில் பயன்படுத்துங்கள்."
        ]

    else:

        sdg2 = [
            "தற்போதுள்ள மண் வளத்தை பராமரிக்கவும்.",
            "பயிர் ஊட்டச்சத்துக்களை தொடர்ந்து கண்காணிக்கவும்.",
            "தேவைக்கேற்ப பசுந்தாள் உரம் பயன்படுத்தலாம்."
        ]

        sdg12 = [
            "தேவையற்ற உரப் பயன்பாட்டைத் தவிர்க்கவும்.",
            "இயற்கை உரங்களை தேவைக்கேற்ப மட்டும் பயன்படுத்தவும்.",
            "நீர் வீணாவதைத் தவிர்க்கவும்.",
            "மண் பரிசோதனை அடிப்படையில் உரமிடுங்கள்."
        ]

    return sdg2, sdg12


# ============================================================
# HERO
# ============================================================

st.markdown(
    '<div class="hero"><div class="hero-title">🌱 Smart Soil & Crop Advisor</div><div class="hero-subtitle">IoT-Based Soil Monitoring • Machine Learning • Farmer-Friendly Recommendations</div></div>',
    unsafe_allow_html=True
)


# ============================================================
# STATUS
# ============================================================

st.markdown(
    '<div class="status-box"><div class="status-title">🟢 System Ready</div><div class="status-text">ESP32 → Blynk Cloud → Streamlit → Machine Learning Prediction</div></div>',
    unsafe_allow_html=True
)


# ============================================================
# SOIL ANALYSIS
# ============================================================

st.markdown(
    '<div class="section-title">🔍 Soil Analysis</div>',
    unsafe_allow_html=True
)

analyze = st.button(
    "🌱  ANALYZE SOIL & GET CROP RECOMMENDATION",
    use_container_width=True
)


# ============================================================
# ANALYZE
# ============================================================

if analyze:

    st.info("🔄 Reading latest sensor values from Blynk...")

    # --------------------------------------------------------
    # READ SENSOR DATA
    # --------------------------------------------------------

    ph = fetch_value("V0")
    moisture = fetch_value("V1")
    humidity = fetch_value("V2")
    temperature = fetch_value("V3")
    nitrogen = fetch_value("V4")
    phosphorus = fetch_value("V5")
    potassium = fetch_value("V6")


    # ========================================================
    # BLYNK CONNECTION
    # ========================================================

    st.markdown(
        '<div class="section-title">📡 Blynk Sensor Connection</div>',
        unsafe_allow_html=True
    )

    blynk_data = pd.DataFrame({
        "Virtual Pin": [
            "V0", "V1", "V2", "V3",
            "V4", "V5", "V6"
        ],
        "Sensor": [
            "Soil pH",
            "Moisture",
            "Humidity",
            "Temperature",
            "Nitrogen",
            "Phosphorus",
            "Potassium"
        ],
        "Value": [
            ph,
            moisture,
            humidity,
            temperature,
            nitrogen,
            phosphorus,
            potassium
        ]
    })

    st.dataframe(
        blynk_data,
        use_container_width=True,
        hide_index=True
    )


    # ========================================================
    # SENSOR DATA
    # ========================================================

    st.markdown(
        '<div class="section-title">📊 Live Soil Parameters</div>',
        unsafe_allow_html=True
    )


    # FIRST ROW
    c1, c2, c3, c4 = st.columns(4)

    with c1:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🧪</div><div class="sensor-name">Soil pH</div><div class="sensor-value">{ph:.2f}</div><div class="sensor-unit">pH Level</div></div>',
            unsafe_allow_html=True
        )

    with c2:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">💧</div><div class="sensor-name">Moisture</div><div class="sensor-value">{moisture:.1f}</div><div class="sensor-unit">% Moisture</div></div>',
            unsafe_allow_html=True
        )

    with c3:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🌫️</div><div class="sensor-name">Humidity</div><div class="sensor-value">{humidity:.1f}</div><div class="sensor-unit">% Humidity</div></div>',
            unsafe_allow_html=True
        )

    with c4:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🌡️</div><div class="sensor-name">Temperature</div><div class="sensor-value">{temperature:.1f}</div><div class="sensor-unit">°C</div></div>',
            unsafe_allow_html=True
        )


    st.write("")


    # SECOND ROW
    c5, c6, c7 = st.columns(3)

    with c5:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🟢</div><div class="sensor-name">Nitrogen</div><div class="sensor-value">{nitrogen:.1f}</div><div class="sensor-unit">N</div></div>',
            unsafe_allow_html=True
        )

    with c6:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🔵</div><div class="sensor-name">Phosphorus</div><div class="sensor-value">{phosphorus:.1f}</div><div class="sensor-unit">P</div></div>',
            unsafe_allow_html=True
        )

    with c7:

        st.markdown(
            f'<div class="sensor-card"><div class="sensor-icon">🟣</div><div class="sensor-name">Potassium</div><div class="sensor-value">{potassium:.1f}</div><div class="sensor-unit">K</div></div>',
            unsafe_allow_html=True
        )


    # ========================================================
    # MACHINE LEARNING
    # ========================================================

    sample = np.array([[
        ph,
        moisture,
        humidity,
        temperature,
        nitrogen,
        phosphorus,
        potassium
    ]])


    try:

        sample_scaled = scaler.transform(sample)

        quality_pred = quality_model.predict(sample_scaled)

        soil_quality = le_quality.inverse_transform(
            quality_pred
        )[0]

        crop_pred = crop_model.predict(sample_scaled)

        crop = le_crop.inverse_transform(
            crop_pred
        )[0]

    except Exception as e:

        st.error(
            f"Machine Learning prediction failed: {e}"
        )

        st.stop()


    # ========================================================
    # RECOMMENDATIONS
    # ========================================================

    suggestion, fertilizer, irrigation = get_recommendation(
        soil_quality
    )

    sdg2, sdg12 = get_sdg_recommendation(
        soil_quality
    )


    # ========================================================
    # ML RESULT
    # ========================================================

    st.markdown(
        '<div class="section-title">🤖 Machine Learning Result</div>',
        unsafe_allow_html=True
    )


    r1, r2 = st.columns(2)


    with r1:

        st.markdown(
            f'<div class="result-card"><div class="result-label">🌱 Soil Quality</div><div class="quality-result">{soil_quality}</div><div class="result-description">{suggestion}</div></div>',
            unsafe_allow_html=True
        )


    with r2:

        st.markdown(
            f'<div class="result-card"><div class="result-label">🌾 Recommended Crop</div><div class="crop-result">{crop}</div><div class="result-description">Crop recommendation generated using the trained machine learning model.</div></div>',
            unsafe_allow_html=True
        )


    # ========================================================
    # FARMER ACTION
    # ========================================================

    st.markdown(
        '<div class="section-title">👨‍🌾 Farmer Action Plan</div>',
        unsafe_allow_html=True
    )


    a1, a2 = st.columns(2)


    with a1:

        st.markdown(
            f'<div class="action-card"><div class="action-title">🌿 Fertilizer & Organic Input</div><div class="action-content">{fertilizer}</div></div>',
            unsafe_allow_html=True
        )


    with a2:

        st.markdown(
            f'<div class="action-card"><div class="action-title">💧 Irrigation Guidance</div><div class="action-content">{irrigation}</div></div>',
            unsafe_allow_html=True
        )


    # ========================================================
    # SDG
    # ========================================================

    st.markdown(
        '<div class="section-title">🌍 Sustainable Agriculture Recommendations</div>',
        unsafe_allow_html=True
    )


    s1, s2 = st.columns(2)


    sdg2_html = "<br>".join(
        [f"• {x}" for x in sdg2]
    )

    sdg12_html = "<br>".join(
        [f"• {x}" for x in sdg12]
    )


    with s1:

        st.markdown(
            f'<div class="sdg-card"><div class="sdg-title">🌾 SDG 2 – Zero Hunger</div><div class="sdg-text">{sdg2_html}</div></div>',
            unsafe_allow_html=True
        )


    with s2:

        st.markdown(
            f'<div class="sdg-card"><div class="sdg-title">♻️ SDG 12 – Responsible Consumption</div><div class="sdg-text">{sdg12_html}</div></div>',
            unsafe_allow_html=True
        )


    # ========================================================
    # FARMER SUMMARY
    # ========================================================

    st.markdown(
        '<div class="section-title">📋 Analysis Summary</div>',
        unsafe_allow_html=True
    )


    summary = pd.DataFrame({
        "Parameter": [
            "Soil pH",
            "Moisture",
            "Humidity",
            "Temperature",
            "Nitrogen",
            "Phosphorus",
            "Potassium",
            "Soil Quality",
            "Recommended Crop"
        ],

        "Value": [
            ph,
            moisture,
            humidity,
            temperature,
            nitrogen,
            phosphorus,
            potassium,
            soil_quality,
            crop
        ]
    })


    st.dataframe(
        summary,
        use_container_width=True,
        hide_index=True
    )


    # ========================================================
    # SAVE HISTORY
    # ========================================================

    history_file = "history.csv"

    record = {
        "Date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "pH": ph,
        "Moisture": moisture,
        "Humidity": humidity,
        "Temperature": temperature,
        "Nitrogen": nitrogen,
        "Phosphorus": phosphorus,
        "Potassium": potassium,
        "Soil Quality": soil_quality,
        "Recommended Crop": crop,
        "Fertilizer Recommendation": fertilizer.replace(
            "<br>", " | "
        ),
        "Irrigation Recommendation": irrigation,
        "SDG 2 Recommendations": " | ".join(sdg2),
        "SDG 12 Recommendations": " | ".join(sdg12)
    }


    new_record = pd.DataFrame([record])


    try:

        try:

            old_history = pd.read_csv(
                history_file
            )

            history = pd.concat(
                [old_history, new_record],
                ignore_index=True
            )

        except FileNotFoundError:

            history = new_record


        history.to_csv(
            history_file,
            index=False
        )

        st.success(
            "✅ Analysis saved successfully."
        )

    except Exception as e:

        st.warning(
            f"Could not save history: {e}"
        )


    # ========================================================
    # SEND RESULT TO BLYNK V8
    # ========================================================

    try:

        result_text = f"{crop} - {soil_quality}"

        blynk_url = (
            f"https://blynk.cloud/external/api/update"
            f"?token={TOKEN}"
            f"&V8={result_text}"
        )

        response = requests.get(
            blynk_url,
            timeout=10
        )

        if response.status_code == 200:

            st.success(
                "📲 Prediction sent to Blynk V8."
            )

        else:

            st.warning(
                f"Blynk V8 update failed: "
                f"HTTP {response.status_code}"
            )

    except Exception as e:

        st.warning(
            f"Could not update Blynk V8: {e}"
        )


# ============================================================
# HISTORY
# ============================================================

st.markdown(
    '<div class="section-title">📜 Analysis History</div>',
    unsafe_allow_html=True
)


try:

    history = pd.read_csv(
        "history.csv"
    )

    if not history.empty:

        st.dataframe(
            history,
            use_container_width=True,
            hide_index=True
        )

        csv_data = history.to_csv(
            index=False
        ).encode("utf-8")


        st.download_button(
            label="⬇️ Download Analysis History",
            data=csv_data,
            file_name="soil_analysis_history.csv",
            mime="text/csv"
        )

    else:

        st.info(
            "No soil analysis history available."
        )

except FileNotFoundError:

    st.info(
        "No analysis has been saved yet. "
        "Run a soil analysis to create history."
    )


# ============================================================
# FOOTER
# ============================================================

st.markdown(
    '<div class="footer">🌱 <b>Smart Soil & Crop Advisor</b><br>IoT • Machine Learning • Sustainable Agriculture<br>Smart Agriculture and Soil Health Monitoring System</div>',
    unsafe_allow_html=True
)