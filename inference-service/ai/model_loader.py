"""Architecture is copied exactly from your main.py so the state_dict loads unchanged."""
import torch, torch.nn as nn
from torchvision import models

class HybridEfficientSwin(nn.Module):
    def __init__(self, num_classes=11):
        super().__init__()
        self.cnn = models.efficientnet_b0(weights=None)
        cnn_out = self.cnn.classifier[1].in_features
        self.cnn.classifier = nn.Identity()
        self.swin = models.swin_t(weights=None)
        swin_out = self.swin.head.in_features
        self.swin.head = nn.Identity()
        self.fusion = nn.Sequential(
            nn.Linear(cnn_out + swin_out, 512), nn.BatchNorm1d(512), nn.ReLU(),
            nn.Dropout(0.4), nn.Linear(512, num_classes))

    def forward(self, x):
        return self.fusion(torch.cat((self.cnn(x), self.swin(x)), dim=1))

ARCHITECTURES = {"HybridEfficientSwin": HybridEfficientSwin}
_cache = {}

def get_model(cfg: dict):
    """Loaded once per process, reused for every request."""
    if "model" not in _cache:
        device = torch.device(cfg["device"])
        model = ARCHITECTURES[cfg["architecture"]](num_classes=len(cfg["class_names"]))
        state = torch.load(cfg["weights_path"], map_location=device)
        model.load_state_dict(state)  # fails loudly on mismatch; no silent fallback
        _cache["model"] = model.to(device).eval()
    return _cache["model"]
