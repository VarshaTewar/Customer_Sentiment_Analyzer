from flask import Flask, request, jsonify
from flask_cors import CORS  
import pickle
import re

app = Flask(__name__)
CORS(app) 

# Load model & vectorizer
model = pickle.load(open("sentiment_model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z\s]", "", text)
    return text

@app.route("/")
def home():
    return "AI Customer Sentiment Analyzer API is running"

@app.route("/analyze", methods=["POST"])
def analyze_sentiment():
    data = request.get_json()

    if "review" not in data:
        return jsonify({"error": "No review provided"}), 400

    review = clean_text(data["review"])
    review_vec = vectorizer.transform([review])
    prediction = model.predict(review_vec)[0]
    confidence = max(model.predict_proba(review_vec)[0])

    return jsonify({
        "review": data["review"],
        "sentiment": prediction,
        "confidence": round(confidence, 2)
    })

@app.route("/analyze-batch", methods=["POST"])
def analyze_batch():
    data = request.get_json()
    reviews = data.get("reviews", [])

    results = []

    for review in reviews:
        cleaned = clean_text(review)
        vec = vectorizer.transform([cleaned])
        sentiment = model.predict(vec)[0]
        results.append(sentiment)

    summary = {
        "positive": results.count("positive"),
        "neutral": results.count("neutral"),
        "negative": results.count("negative")
    }

    return jsonify({
        "summary": summary,
        "total_reviews": len(reviews)
    })

if __name__ == "__main__":
    app.run(debug=True)
