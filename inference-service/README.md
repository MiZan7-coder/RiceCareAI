# RiceCare AI – Inference Service (Module 1)

Wraps your trained HybridEfficientSwin (EfficientNet-B0 + Swin-T, 11 classes).

## Run
    pip install -r requirements.txt
    cp /path/to/best_hybrid_swin_11_classes.pth models/
    uvicorn app.main:app --port 8000
    # POST an image to /api/v1/predict ; docs at /docs

## Implemented
- Config-driven model load (once at startup), preprocessing + image validation
- Top-3 predictions, softmax entropy/margin reliability flag
- Grad-CAM on the EfficientNet branch (real, computed per request)

## NOT implemented (reported as unavailable, never faked)
- Swin Attention Rollout
- Your thesis uncertainty method (current one is labeled `is_research_method: false`)
- Out-of-domain detection (softmax cannot do this reliably)

## Knowledge base
Disease names only. No treatment or chemical text is shipped until experts approve it.
