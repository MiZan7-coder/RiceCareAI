import base64, cv2, numpy as np, torch

def grad_cam(model, x: torch.Tensor, class_idx: int):
    """Grad-CAM on the EfficientNet branch's last conv block (model.cnn.features[-1])."""
    store = {}
    layer = model.cnn.features[-1]
    h1 = layer.register_forward_hook(lambda m, i, o: store.__setitem__("a", o))
    h2 = layer.register_full_backward_hook(lambda m, gi, go: store.__setitem__("g", go[0]))
    try:
        model.zero_grad()
        with torch.enable_grad():
            x = x.clone().requires_grad_(True)
            logits = model(x)
            logits[0, class_idx].backward()
        w = store["g"].mean(dim=(2, 3), keepdim=True)
        cam = torch.relu((w * store["a"]).sum(1))[0].detach().cpu().numpy()
    finally:
        h1.remove(); h2.remove()
    cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)
    return cam

def heatmap_png_b64(cam: np.ndarray, size) -> str:
    cam = cv2.resize(cam, (size[1], size[0]))
    color = cv2.applyColorMap((cam * 255).astype(np.uint8), cv2.COLORMAP_JET)
    ok, buf = cv2.imencode(".png", color)
    return base64.b64encode(buf.tobytes()).decode()

def attention_rollout_unavailable() -> dict:
    return {"available": False,
            "reason": "Attention Rollout is not implemented for torchvision Swin-T "
                      "(shifted-window attention). It needs a model-specific implementation."}
