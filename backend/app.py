
from flask import Flask, request, jsonify
from flask_cors import CORS
import ollama  
import os

app = Flask(__name__)
CORS(app)  # erlaubt Anfragen vom Frontend (localhost)

# 1️⃣ Flutter-Wissen laden
wissen_path = os.path.join(os.path.dirname(__file__), "..", "wissen", "flutter.txt")
with open(wissen_path, "r", encoding="utf-8") as f:
    flutter_wissen = f.read()

# 2️⃣ System-Prompt definieren
system_prompt = {
    "role": "system",
    "content": "Du bist ein KI-Lernassistent für Flutter. Antworte immer auf Deutsch, freundlich, verständlich und detailliert. Nutze primär das bereitgestellte Wissen aus der Flutter-Datei."
}

@app.route("/ask", methods=["POST"])
def ask():
    data = request.get_json()
    question = data.get("question", "")

    if not question:
        return jsonify({"answer": "Bitte gib eine Frage ein."})
   
    # 3️⃣ Prompt mit lokalem Wissen + User-Frage
    prompt = f"{flutter_wissen}\n\nBenutzerfrage: {question}"
    
    # Ollama Chat
    response = ollama.chat(
        model="mistral",
        messages=[
            system_prompt,
            {"role": "user", "content": prompt}
        ]
    )

    print(response["message"]["content"])  # Ausgabe im Terminal
    answer = response["message"]["content"]
    return jsonify({"answer": answer})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
