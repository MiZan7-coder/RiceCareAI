# RiceCare AI 🌾

RiceCare AI is an AI-powered platform for early detection of rice leaf diseases using a Hybrid CNN–Vision Transformer (ViT) model. It provides disease identification, explanations, and intelligent recommendations for suitable treatments, pesticides, and fertilizers to support farmers in improving crop health and productivity.

## Project Structure

- `frontend/` — Next.js web application
- `backend/` — FastAPI backend service
- `inference-service/` — Hybrid CNN–ViT model inference, explainability, and uncertainty estimation service

## Pre-trained Model Weights

Due to GitHub's 100 MB file size limit, the trained model (`best_hybrid_swin_11_classes.pth`) is hosted on Google Drive.

1. Download the model from [Google Drive](https://drive.google.com/file/d/1D7UwyCdZeu2WreLqNhv2hGfSqeV7ROyr/view?usp=sharing).
2. Place the downloaded `.pth` file inside the `inference-service/models/` directory:
   ```text
   inference-service/models/best_hybrid_swin_11_classes.pth
