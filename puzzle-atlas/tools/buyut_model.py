"""realesr-general-x4v3.pth -> ONNX, PyTorch kurmadan: python3 tools/buyut_model.py model.pth gen.onnx
Ağırlık: github.com/xinntao/Real-ESRGAN, v0.2.5.0 sürümü. Dosyadan yalnızca sayı dizileri okunur, kod çalıştırılmaz."""
import sys,zipfile,pickle,numpy as np,onnx,collections
from onnx import helper as h,numpy_helper as nh,TensorProto as T
z=zipfile.ZipFile(sys.argv[1]);root=z.namelist()[0].split('/')[0]
class FS:pass
class Up(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
        if n=='_rebuild_tensor_v2':return lambda st,off,size,stride,*a:(np.frombuffer(z.read(f'{root}/data/{st[2]}'),st[1])[off:off+int(np.prod(size))].reshape(size))
        if n in('FloatStorage','HalfStorage'):return {'FloatStorage':np.float32,'HalfStorage':np.float16}[n]
        raise ValueError((m,n))
    def persistent_load(s,p):return p
d=Up(z.open(f'{root}/data.pkl')).load();d=d.get('params_ema',d.get('params',d));K=sorted({int(k.split('.')[1]) for k in d});print(len(K),d['body.0.weight'].shape,d[f'body.{K[-1]}.weight'].shape)
N=[];I=[];x='x'
for i in K:
    w=d[f'body.{i}.weight'].astype(np.float32);o=f'o{i}'
    if w.ndim==4:
        I+=[nh.from_array(w,f'w{i}'),nh.from_array(d[f'body.{i}.bias'].astype(np.float32),f'b{i}')];N.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1]*4,kernel_shape=[3,3]))
    else:I.append(nh.from_array(w.reshape(-1,1,1),f'w{i}'));N.append(h.make_node('PRelu',[x,f'w{i}'],[o]))
    x=o
N.append(h.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'));I.append(nh.from_array(np.array([1,1,4,4],np.float32),'sc'));N.append(h.make_node('Resize',['x','','sc'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'));N.append(h.make_node('Add',['ps','up'],['y']))
g=h.make_graph(N,'g',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],I);mm=h.make_model(g,opset_imports=[h.make_opsetid('',17)],ir_version=8);onnx.checker.check_model(mm);onnx.save(mm,sys.argv[2])
