#!/usr/bin/env python3
"""StarHopping - scarica comete e asteroidi da JPL SBDB e crea il file di interscambio
starhopping-corpi-minori.json da copiare sul telefono e importare in
Altro > Comete e asteroidi > "Importa file dal PC".

Uso:   python3 aggiorna_dati.py [--comete] [--asteroidi] [-o file.json]
Senza opzioni scarica entrambi. Richiede solo Python 3 (nessun pacchetto esterno)."""
import argparse, json, sys, time, urllib.parse, urllib.request, datetime

API = "https://ssd-api.jpl.nasa.gov/sbdb_query.api"
JD_UNIX_EPOCH = 2440587.5

def url_for(kind):
    if kind == "c":
        f = "full_name,e,q,i,om,w,tp,M1,K1"; cd = '{"AND":["M1|DF"]}'; k = "c"
    else:
        f = "full_name,a,e,i,om,w,ma,epoch,H,G"; cd = '{"AND":["H|LT|10"]}'; k = "a"
    return f"{API}?fields={urllib.parse.quote(f)}&sb-kind={k}&sb-cdata={urllib.parse.quote(cd)}"

def num(row, idx, f):
    v = row[idx[f]]
    if v in (None, ""): return None
    try: return float(v)
    except ValueError: return None

def convert(js, kind, now_jd=None):
    now_jd = now_jd or time.time() / 86400 + JD_UNIX_EPOCH
    idx = {f: i for i, f in enumerate(js["fields"])}
    out = []
    for row in js["data"]:
        name = " ".join(str(row[idx["full_name"]] or "").split())
        if not name: continue
        if kind == "c":
            x = {"id": name, **{k: num(row, idx, k) for k in ("e", "q", "i", "om", "w", "tp", "M1", "K1")}}
            if any(x[k] is None for k in ("e", "q", "i", "om", "w", "tp", "M1")): continue
            if x["K1"] is None: x["K1"] = 10.0
            # tieni le comete con un passaggio al perielio tra -60 e +500 giorni (anche periodiche)
            e, q, tp = x["e"], x["q"], x["tp"]
            if e < 1 and q > 0:
                a = q / (1 - e); P = 365.25 * a ** 1.5
                d = (now_jd - tp) % P; nxt = -d if d < P / 2 else P - d
                if not (-60 <= nxt <= 500) and not (-60 <= (tp - now_jd) <= 500): continue
            elif not (-60 <= tp - now_jd <= 500): continue
            out.append(x)
        else:
            x = {"id": name, **{k: num(row, idx, k) for k in ("a", "e", "i", "om", "w", "ma", "epoch", "H", "G")}}
            if any(x[k] is None for k in ("a", "e", "i", "om", "w", "ma", "epoch", "H")): continue
            if x["G"] is None: x["G"] = 0.15
            out.append(x)
    return out

def fetch(kind):
    req = urllib.request.Request(url_for(kind), headers={"User-Agent": "StarHopping/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode("utf-8"))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--comete", action="store_true"); ap.add_argument("--asteroidi", action="store_true")
    ap.add_argument("-o", "--output", default="starhopping-corpi-minori.json")
    a = ap.parse_args(); both = not (a.comete or a.asteroidi)
    res = {"format": "starhopping-smallbodies", "generated": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    for kind, key, label, on in (("c", "comets", "comete", a.comete or both), ("a", "asteroids", "asteroidi", a.asteroidi or both)):
        if not on: continue
        print(f"Scarico {label}…", flush=True)
        try: res[key] = convert(fetch(kind), kind)
        except Exception as e: sys.exit(f"Errore nello scarico di {label}: {e}")
        print(f"  {len(res[key])} {label}")
    with open(a.output, "w", encoding="utf-8") as f: json.dump(res, f, separators=(",", ":"))
    print(f"Creato {a.output}: copialo sul telefono e importalo in StarHopping.")

if __name__ == "__main__":
    main()
