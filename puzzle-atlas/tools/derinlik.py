"""Bölüm sonundaki 3 boyutlu gösterim için derinlik haritaları: img/tr-*.jpg → img/d/tr-*.jpg (720 px, gri; açık = yakın).
Model: Depth Anything V2 Small (Apache 2.0), ONNX: github.com/fabio-sim/Depth-Anything-ONNX v2.0.0 depth_anything_v2_vits.onnx
Kullanım: python tools/derinlik.py model.onnx [tr-1 tr-2 ...]   Düz desenler (js/kure.js DUZ listesi) atlanır."""
import sys, os
import numpy as np, onnxruntime as rt
from PIL import Image, ImageFilter
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img'); DUZ = {'tr-5', 'tr-18'}; n = 518
o = rt.SessionOptions(); o.intra_op_num_threads = 4
S = rt.InferenceSession(sys.argv[1], o, providers=['CPUExecutionProvider']); g = S.get_inputs()[0].name
os.makedirs(os.path.join(K, 'd'), exist_ok=True)
for a in sys.argv[2:] or [f'tr-{i}' for i in range(1, 51)]:
    if a in DUZ: continue
    i = Image.open(os.path.join(K, a + '.jpg')).convert('RGB').resize((n, n), Image.BICUBIC)
    x = (np.asarray(i, np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
    d = np.squeeze(S.run(None, {g: x.transpose(2, 0, 1)[None].astype(np.float32)})[0]); lo, hi = np.percentile(d, [.5, 99.5])
    m = Image.fromarray((np.clip((d - lo) / (hi - lo), 0, 1) * 255).astype(np.uint8)).resize((720, 720), Image.BICUBIC)
    m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.6)).save(os.path.join(K, 'd', a + '.jpg'), quality=88, optimize=True)
