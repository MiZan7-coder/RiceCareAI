"""SOFTMAX-BASED reliability signals only. These are NOT your thesis's uncertainty
method. Replace/extend `compute` once your research implementation is available."""
import math, torch

def compute(probs: torch.Tensor, cfg: dict) -> dict:
    p = probs.detach().cpu().flatten()
    top2 = torch.topk(p, 2).values
    entropy = float(-(p * torch.log(p.clamp_min(1e-12))).sum())
    norm_entropy = entropy / math.log(len(p))
    margin = float(top2[0] - top2[1])
    reliable = float(top2[0]) >= cfg["confidence_threshold"] and margin >= cfg["margin_threshold"]
    return {
        "method": "softmax_entropy_margin",
        "is_research_method": False,
        "normalized_entropy": round(norm_entropy, 4),
        "top1_top2_margin": round(margin, 4),
        "status": "confident" if reliable else "uncertain",
        "note": "Softmax scores cannot detect images outside the training domain.",
    }

def mc_dropout(model, x, passes: int):
    """Optional: enable only Dropout layers at inference, average N passes."""
    if passes <= 0:
        return None
    model.eval()
    for m in model.modules():
        if isinstance(m, torch.nn.Dropout):
            m.train()
    with torch.no_grad():
        stack = torch.stack([torch.softmax(model(x), 1) for _ in range(passes)])
    model.eval()
    return {"mean_probs": stack.mean(0), "std_top": float(stack.std(0).max())}
