"""Pack an Ara export for the classic renderer, optionally adding its native top."""
import argparse
import copy
import io
import json
import struct
from pathlib import Path

from PIL import Image


def read_glb(path):
    data = path.read_bytes()
    size, kind = struct.unpack_from("<I4s", data, 12)
    if kind != b"JSON" or data[:4] != b"glTF":
        raise ValueError(f"Invalid GLB: {path}")
    return json.loads(data[20:20 + size]), data[28 + size:]


def pack(body, garment):
    original, binary = read_glb(body)
    result = copy.deepcopy(original)
    for key in ("accessors", "bufferViews", "materials", "textures", "images"):
        result[key] = []
    buffers = bytearray()
    cached = {}

    def append_view(data, description):
        buffers.extend(b"\x00" * (-len(buffers) % 4))
        index = len(result["bufferViews"])
        result["bufferViews"].append({
            **description, "buffer": 0, "byteOffset": len(buffers), "byteLength": len(data)
        })
        buffers.extend(data)
        return index

    def entries_for(source, payload):
        def slice_view(view):
            offset = view.get("byteOffset", 0)
            return payload[offset:offset + view["byteLength"]]

        def use(collection, source_id):
            key = id(source), collection, source_id
            if key in cached:
                return cached[key]
            entry = copy.deepcopy(source[collection][source_id])
            if collection == "accessors":
                entry["bufferView"] = use("bufferViews", entry["bufferView"])
            elif collection == "bufferViews":
                index = append_view(slice_view(entry), entry)
                cached[key] = index
                return index
            elif collection == "materials":
                for name in ("normalTexture", "occlusionTexture", "emissiveTexture"):
                    entry.pop(name, None)
                pbr = entry.get("pbrMetallicRoughness", {})
                pbr.pop("metallicRoughnessTexture", None)
                if "baseColorTexture" in pbr:
                    texture = pbr["baseColorTexture"]
                    texture["index"] = use("textures", texture["index"])
            elif collection == "textures":
                entry["source"] = use("images", entry["source"])
            elif collection == "images":
                texture = Image.open(io.BytesIO(slice_view(source["bufferViews"][entry["bufferView"]])))
                texture.thumbnail((512, 512), Image.Resampling.LANCZOS)
                image = io.BytesIO()
                if entry["mimeType"] == "image/jpeg":
                    texture.convert("RGB").save(image, "JPEG", quality=88, optimize=True)
                else:
                    texture.save(image, "PNG", optimize=True)
                entry["bufferView"] = append_view(image.getvalue(), {})
            index = len(result[collection])
            result[collection].append(entry)
            cached[key] = index
            return index

        return use

    def primitives(source, payload, keep):
        use = entries_for(source, payload)
        return [
            {"attributes": {name: use("accessors", index) for name, index in item["attributes"].items()},
             "indices": use("accessors", item["indices"]),
             "material": use("materials", item["material"])}
            for item in source["meshes"][0]["primitives"]
            if keep(source["materials"][item["material"]]["name"])
        ]

    source_mesh = original["meshes"][0]
    parts = primitives(original, binary, lambda name: name not in {"Wrist beads", "Bead spacers"})
    if garment:
        jacket, data = read_glb(garment)
        if jacket["nodes"] != original["nodes"]:
            raise ValueError("Garment and body must use the same bind pose and joint indices")
        parts += primitives(jacket, data, lambda name: name in {"Oversized tee", "Tee rib", "Tank top", "Singlet rib-knit cotton", "Singlet sewn bindings"})
    result["meshes"] = [{"name": source_mesh["name"], "primitives": parts}]
    for node in result["nodes"]:
        node.pop("weights", None)
    use = entries_for(original, binary)
    for skin in result["skins"]:
        skin["inverseBindMatrices"] = use("accessors", skin["inverseBindMatrices"])
    result["animations"] = [clip for clip in result["animations"] if clip["name"].lower() in {"idle", "walk", "run"}]
    for clip in result["animations"]:
        channels = [channel for channel in clip["channels"] if channel["target"]["path"] != "weights"]
        samplers = []
        for channel in channels:
            sampler = clip["samplers"][channel["sampler"]].copy()
            sampler["input"] = use("accessors", sampler["input"])
            sampler["output"] = use("accessors", sampler["output"])
            channel["sampler"] = len(samplers)
            samplers.append(sampler)
        clip["channels"], clip["samplers"] = channels, samplers
    buffers.extend(b"\x00" * (-len(buffers) % 4))
    result["buffers"] = [{"byteLength": len(buffers)}]
    manifest = json.dumps(result, separators=(",", ":")).encode()
    manifest += b" " * (-len(manifest) % 4)
    return (struct.pack("<4sII", b"glTF", 2, 28 + len(manifest) + len(buffers))
            + struct.pack("<I4s", len(manifest), b"JSON") + manifest
            + struct.pack("<I4s", len(buffers), b"BIN\x00") + buffers)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("body", type=Path)
    args.add_argument("output", type=Path)
    args.add_argument("--native-top", type=Path)
    args = args.parse_args()
    args.output.write_bytes(pack(args.body, args.native_top))
