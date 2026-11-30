"""WAVEZ Character Lab 2.0.2: prepare local assets and serve on localhost."""
import argparse, hashlib, json, pathlib, struct, urllib.request, concurrent.futures
import http.server, webbrowser, functools
ROOT = pathlib.Path(__file__).resolve().parent
SOURCE = "https://raw.githubusercontent.com/kblood/CharacterCreator/852e48f316b90a0937234886630e4fb4cdfd1f78/output/"
ENGINE = "https://raw.githubusercontent.com/mrdoob/three.js/r170/"
ASSETS = {
"base_body_anim.glb":"bdbdab04eb85903e46c56ff56c7a1ea0cbe9c78b",
"clothing.json":"f6a1dbfd3069d1faa5bd4124e85ad47c2b62f143",
"hair.json":"5b9bcb26cc3c3646fc550bcd82c92e6bc1372777",
"clothing_tshirt.glb":"ce7966dfd52c4bc6158e1e3b21969e6a63b066da",
"clothing_hoodie.glb":"85999d3584078c11e9e4637ea53d88b150a775c3",
"clothing_shorts.glb":"28ad2e22376347539ebd63a6620f095241385799",
"clothing_jeans.glb":"10b38785efef7196bc9903c9d8cdf236d28dc584",
"hair_short02.glb":"55243e1eb018ca44bd890f9acacb8c874eeb96f8",
"hair_bob02.glb":"5ea4a7c8cf49670ff3ec9214b8240fdf72aa144a",
"hair_long01.glb":"3a898bb098bd81ff45b24422890a47320a5d922d",
"hair_short04.glb":"2be20f473553de135a73c04bcfaaa4b66ccca674"}
MODULES = ["build/three.module.js","examples/jsm/loaders/GLTFLoader.js","examples/jsm/controls/OrbitControls.js","examples/jsm/utils/BufferGeometryUtils.js","LICENSE"]
def verify(data,name,sha=None):
    if sha and hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()!=sha:
        raise ValueError("Hash incompatível: "+name)
    if name.endswith(".glb"):
        if len(data)<20 or struct.unpack_from("<4sII",data)!=(b"glTF",2,len(data)):
            raise ValueError("GLB inválido: "+name)
    elif name.endswith(".json"):
        json.loads(data)
    elif name.endswith(".js") and (len(data)<100 or b"<html" in data[:100].lower()):
        raise ValueError("Módulo inválido: "+name)
def fetch(url,dest,sha=None):
    dest.parent.mkdir(parents=True,exist_ok=True)
    if dest.exists():
        try:
            verify(dest.read_bytes(),dest.name,sha)
            return
        except ValueError:
            pass
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"WAVEZ-Lab/2.0.2"}),timeout=90) as response:
                data=response.read()
            verify(data,dest.name,sha)
            tmp=dest.with_suffix(dest.suffix+".part")
            tmp.write_bytes(data);tmp.replace(dest)
            print("OK",dest.name,flush=True)
            return
        except Exception as e:
            if attempt==2:
                raise RuntimeError("Não foi possível baixar "+dest.name+": "+str(e)) from e
def prepare():
    jobs=[(SOURCE+n,ROOT/"assets"/n,h) for n,h in ASSETS.items()]
    jobs += [(ENGINE+n,ROOT/"vendor"/"three"/n,None) for n in MODULES]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(lambda x:fetch(*x),jobs))
    html=(ROOT/"index.html").read_text(encoding="utf-8")
    html=html.replace("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","./vendor/three/build/three.module.js")
    html=html.replace("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/","./vendor/three/examples/jsm/")
    (ROOT/"local.html").write_text(html,encoding="utf-8")
def main():
    p=argparse.ArgumentParser();p.add_argument("--prepare-only",action="store_true");p.add_argument("--port",type=int,default=0);p.add_argument("--no-browser",action="store_true");args=p.parse_args()
    prepare()
    if args.prepare_only:return
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1",args.port),handler) as server:
        url=f"http://127.0.0.1:{server.server_port}/local.html?offline=1"
        print("Abrir:",url,flush=True)
        if not args.no_browser:webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=="__main__":main()
