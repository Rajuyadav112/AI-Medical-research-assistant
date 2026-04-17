# Curalink - AI Medical Research Assistant 🩺

Curalink is an advanced, full-stack AI-powered medical reasoning engine designed to bridge the gap between complex clinical research and actionable patient insights.

Instead of generic chatbot responses, Curalink leverages query expansion and deep parallel retrieval to fetch real-time clinical trials and publications, synthesizes those findings using open-source Large Language Models, and returns highly tailored, source-backed medical intelligence.

## 🚀 Key Features

* **Context-Aware Query Expansion:** Understands patient context (Disease, Intent, Location) and expands queries logically (e.g. converting a search for "treatment" under "Parkinson's" to `"Deep Brain Stimulation + Parkinson's disease"`).
* **Deep Clinical Retrieval:** Connects concurrently to three massive medical datasets:
  * 📚 **PubMed REST API** (For peer-reviewed literature)
  * 🌐 **OpenAlex** (For cross-disciplinary research works)
  * 🧪 **ClinicalTrials.gov v2** (For real-world tracking of ongoing interventions)
* **Custom Open Source LLM Reasoning:** Bypasses closed-source constraints by utilizing the `Hugging Face Inference API` (specifically `HuggingFaceH4/zephyr-7b-beta` and `meta-llama/Llama-3.2`) to accurately extract and synthesize complex context.
* **Intelligent Source Attribution:** Eliminates hallucinations by strictly capping synthesis within the retrieved context boundaries and returning heavily formatted, explicitly clickable citations.
* **Premium User Experience:** Features a highly modern, glass-morphic, React + Tailwind v4 user interface built to mirror a state-of-the-art "health companion" rather than a simple CLI bot.

---

## 🛠 Architecture & Tech Stack

Curalink operates on a scalable **MERN** architecture.

* **Frontend:** React 19, Vite, TailwindCSS v4, Lucide-React, React-Markdown.
* **Backend:** Node.js, Express.js.
* **Database:** MongoDB (Atlas M0 Cloud) via Mongoose.
* **AI Infrastructure:** `@huggingface/inference` for Serverless Hugging Face LLM connectivity.

---

## 📦 Local Installation

To run this application locally on your machine, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/Rajuyadav112/AI-Medical-research-assistant.git
cd AI-Medical-research-assistant
```

### 2. Configure Environment Variables
Inside the `server/` directory, create a `.env` file with the following variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
HUGGINGFACE_API_KEY=your_hugging_face_token
```

### 3. Install Dependencies and Run

Open two separate terminal windows.

**Backend Terminal:**
```bash
cd server
npm install
node index.js
```

**Frontend Terminal:**
```bash
cd client
npm install
npm run dev
```

Visit `http://localhost:5173/` in your browser to start your first medical consultation!

---
*Disclaimer: Curalink is a hackathon prototype meant to demonstrate AI reasoning capabilities on public datasets. It is not a substitute for professional medical advice.*
