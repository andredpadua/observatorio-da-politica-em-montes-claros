#!/usr/bin/env python3
"""Gera vereadores.js (aba "Vereadores") com os dados do sistema da Câmara (SAPL).

Uso: python3 vereadores/gerar.py     (de qualquer pasta; só usa a biblioteca padrão e o curl)
O que muda de uma cidade para outra está em vereadores/config.json; nomes curtos e títulos simples, em vereadores/curadoria.json.
Se algo falhar no meio, o vereadores.js antigo fica como estava.
"""
import collections, datetime, html, json, pathlib, re, subprocess, sys, time, unicodedata
from concurrent.futures import ThreadPoolExecutor

AQUI = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else __file__).resolve()
AQUI = AQUI if AQUI.is_dir() else AQUI.parent
C = json.loads((AQUI / "config.json").read_text(encoding="utf-8"))
CUR = json.loads((AQUI / "curadoria.json").read_text(encoding="utf-8"))
SITE, INICIO = C["sapl"], "2025-01-01"
API = SITE + "api/"
HOJE = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).date().isoformat()

# ---------- leitura da API ----------
def baixar(caminho):
    for n in range(10):
        r = subprocess.run(["curl", "-sSf", "--compressed", "-m", "60", API + caminho], capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except ValueError:
            if "404" in r.stderr:
                return {"results": [], "pagination": {"next_page": None, "total_entries": 0}}
            time.sleep(2 + 3 * n)
    raise RuntimeError(f"SAPL não respondeu: {caminho} {r.stderr.strip()}")
def tudo(caminho, filtro=""):
    itens, pagina = [], 1
    while True:
        d = baixar(f"{caminho}/?page_size=100&page={pagina}&o=id{filtro}")   # sem ordem fixa, o SAPL repete e pula registros entre páginas
        itens += d["results"]
        if not d["pagination"]["next_page"]:
            return itens
        pagina += 1
def recentes(autor):                              # só as autorias de matérias deste mandato: do fim para o começo
    itens, pagina = [], 1
    while True:
        d = baixar(f"materia/autoria/?autor={autor}&page_size=100&page={pagina}&o=-id")
        novos = [x for x in d["results"] if x["materia"] in materias]
        itens += novos
        if not d["pagination"]["next_page"] or not novos:
            return itens
        pagina += 1

anos = range(2025, int(HOJE[:4]) + 1)
pedidos = {
    "parlamentares": ("parlamentares/parlamentar",), "filiacoes": ("parlamentares/filiacao",), "partidos": ("parlamentares/partido",),
    "mandatos": ("parlamentares/mandato", f"&legislatura={C['legislatura']}"), "mesas": ("parlamentares/mesadiretora",),
    "na_mesa": ("parlamentares/composicaomesa",), "cargos": ("parlamentares/cargomesa",),
    "comissoes": ("comissoes/comissao",), "periodos": ("comissoes/periodo",), "composicoes": ("comissoes/composicao",),
    "participacoes": ("comissoes/participacao",), "cargos_com": ("comissoes/cargocomissao",), "autores": ("base/autor",),
    **({"votacoes": ("sessao/registrovotacao", "&data_hora__gte=2025-01-01"), "anexadas": ("materia/anexada",)} if C["votos"] else {}),
    **{f"materias{a}": ("materia/materialegislativa", f"&ano={a}") for a in anos},
    **{f"normas{a}": ("norma/normajuridica", f"&ano={a}") for a in anos},
}
ex = ThreadPoolExecutor(C.get("paralelo", 6))
D = dict(zip(pedidos, ex.map(lambda p: tudo(*p), pedidos.values())))
por_id = lambda nome: {x["id"]: x for x in D[nome]}
materias = {m["id"]: m for a in anos for m in D[f"materias{a}"]}
normas = {n["materia"]: n for a in anos for n in D[f"normas{a}"] if n["materia"]}
ROTULO = {int(k): v for k, v in C["projetos"].items()}            # projetos de lei, complementares e de emenda à Lei Orgânica
EXECUTIVO, VETO = set(C["executivo"]), set(C["veto"])
OUTRAS = {t: k for k, L in C["outras"].items() for t in L}        # emenda, indicação, moção, requerimento
tipo = lambda i: materias[i]["tipo"]

# ---------- textos ----------
def frase(ementa):
    t = " ".join((ementa or "").split()).strip("“”\" ")
    letras = [c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras) / len(letras) > .6:
        t = t.capitalize()
        for nome in (C["cidade"], "Minas Gerais", "Câmara Municipal", "Poder Executivo", "SUS"):
            t = re.sub(nome, nome, t, flags=re.I)
    t = re.split(r",? e d[áa] outras provid[êe]ncias", t, flags=re.I)[0].strip(" .(”“\"")
    t = re.sub(r"^(Dispõe|Dispoe) sobre (a |o |as |os )?", "", t, flags=re.I)
    t = t[:1].upper() + t[1:]
    return t if len(t) <= 170 else t[:167].rsplit(" ", 1)[0] + "…"
titulo = lambda i: CUR["titulos"].get(str(i)) or frase(materias[i]["ementa"])
rotulo = lambda i: f"{ROTULO[tipo(i)]} {materias[i]['numero']}/{materias[i]['ano']}"
MINUSCULAS = {"de", "da", "do", "das", "dos", "e"}
def nome_proprio(t):
    t = " ".join(t.split())
    if not t.isupper(): return t
    return " ".join(p.lower() if p.lower() in MINUSCULAS and n else p.capitalize() for n, p in enumerate(t.split()))
def no_genero(cargo, sexo):
    cargo = re.sub(r"\(a\)|\(ª\)", "", " ".join(cargo.split()), flags=re.I).replace("Primeiro-", "1º ").replace("Segundo-", "2º ").replace("Primeiro ", "1º ").replace("Segundo ", "2º ")
    p, *resto = cargo.split(" ")
    cargo = " ".join([p.capitalize() if p[0].isalpha() else p] + [x.lower() for x in resto])
    cargo = re.sub(r"vice-?\s?presidente", lambda m: "Vice-presidente" if m.start() == 0 else "vice-presidente", cargo, flags=re.I)
    if sexo == "F":
        cargo = cargo.replace("º secretário", "ª secretária").replace("º vice", "ª vice").replace("º tesoureiro", "ª tesoureira")
        cargo = re.sub(r"^Relator\b", "Relatora", re.sub(r"^Secretário\b", "Secretária", cargo))
    return cargo

# ---------- mesa, comissões, autoria ----------
P, partidos, comissoes = por_id("parlamentares"), por_id("partidos"), por_id("comissoes")
cargos, cargos_com, periodos = por_id("cargos"), por_id("cargos_com"), por_id("periodos")
vale = lambda ini, fim: ini <= HOJE and (not fim or fim >= HOJE)
mesa = next((m for m in D["mesas"] if vale(m["data_inicio"], m["data_fim"])), None)
na_mesa = {c["parlamentar"]: cargos[c["cargo"]]["descricao"] for c in D["na_mesa"] if mesa and c["mesa_diretora"] == mesa["id"]}
na_mesa = {k: v for k, v in na_mesa.items() if not re.search("suplente", v, re.I)}
nova = CUR.get("mesa_nova") or {}
if CUR.get("mesa"): na_mesa = {int(k): v for k, v in CUR["mesa"].items()}
if nova and nova["inicio"] <= HOJE: na_mesa = {int(k): v for k, v in nova["cargos"].items()}
futuro = {int(k): v for k, v in nova["cargos"].items()} if nova and nova["inicio"] > HOJE else {}
ultima = {}
for c in D["composicoes"]:
    p, k = periodos[c["periodo"]], comissoes[c["comissao"]]
    if vale(p["data_inicio"], p["data_fim"]) and k["ativa"] and not (k["data_fim_comissao"] and k["data_fim_comissao"] < HOJE):
        if c["comissao"] not in ultima or p["data_inicio"] > periodos[ultima[c["comissao"]]["periodo"]]["data_inicio"]:
            ultima[c["comissao"]] = c
vigentes = {c["id"]: c["comissao"] for c in ultima.values()}
em_comissao = collections.defaultdict(dict)
for p in D["participacoes"]:
    if p["composicao"] in vigentes and not p["data_desligamento"]:
        nome = re.sub(r"\s+", " ", comissoes[vigentes[p["composicao"]]]["nome"]).strip(" .")
        em_comissao[p["parlamentar"]][nome_proprio(nome)] = cargos_com[p["cargo"]]["nome"]
no_mandato = {m["parlamentar"] for m in D["mandatos"]}
de_autor = {a["id"]: a["object_id"] for a in D["autores"] if a["tipo"] == C["autor_parlamentar"] and a["object_id"] in no_mandato}
autoria, assinam = collections.defaultdict(set), collections.defaultdict(set)
for a, L in zip(de_autor, ex.map(recentes, de_autor)):
    for x in L:
        autoria[de_autor[a]].add(x["materia"]); assinam[x["materia"]].add(de_autor[a])
da_prefeitura = {i for i in materias if tipo(i) in EXECUTIVO}
if C.get("autor_executivo"): da_prefeitura |= {x["materia"] for a in C["autor_executivo"] for x in recentes(a)}

# ---------- votações ----------
votacoes, sem_nome, aprovado, rejeitado = [], 0, {}, {}
if C["votos"]:
    principal = {x["materia_anexada"]: x["materia_principal"] for x in D["anexadas"] if x["materia_principal"] in materias and x["materia_anexada"] in materias and tipo(x["materia_anexada"]) in VETO}
    regs = collections.defaultdict(list)
    SIM, NAO = set(C["aprovado"]), set(C["rejeitado"])
    for r in D["votacoes"]:
        i = r["materia"]
        if i in materias and tipo(i) in set(ROTULO) | VETO and (r["data_hora"] or "") >= INICIO and r["tipo_resultado_votacao"] in SIM | NAO:
            regs[i].append(r)
    finais = {i: max(L, key=lambda r: r["data_hora"]) for i, L in regs.items()}
    nominais = dict(zip(finais, ex.map(lambda r: tudo("sessao/votoparlamentar", f"&votacao={r['id']}"), finais.values())))
    LETRA = {"Sim": "S", "Não": "N", "Abstenção": "A", "Não Votou": "X"}
    for i, r in finais.items():
        veto, caiu, dia = tipo(i) in VETO, r["tipo_resultado_votacao"] in NAO, r["data_hora"][:10]
        if not veto: (rejeitado if caiu else aprovado)[i] = dia
        v = {str(x["parlamentar"]): LETRA[x["voto"]] for x in nominais[i] if x["voto"] in LETRA}
        n = collections.Counter(v.values())
        if not n["S"] + n["N"] or (n["S"], n["N"]) != (r["numero_votos_sim"], r["numero_votos_nao"]):
            sem_nome += 1; continue              # sem registro nominal, ou os nomes não batem com o placar
        p = principal.get(i) if veto else i
        if p and tipo(p) not in ROTULO: p = None
        res = (("Veto derrubado" if n["N"] >= C["derruba"] else "Veto mantido") if veto else "Rejeitado" if caiu else "Aprovado")
        votacoes.append({"id": i, "veto": veto, "r": f"Veto ao {rotulo(p)}" if veto and p else materias[i]["__str__"] if veto else rotulo(i),
                         "t": titulo(p) if p else frase(materias[i]["ementa"]), "d": dia, "res": res,
                         "pl": f"{n['S']} a {n['N']}" + (f", com {n['A']} {'abstenção' if n['A'] == 1 else 'abstenções'}" if n["A"] else ""),
                         "pref": i in da_prefeitura, "v": v})
    votacoes.sort(key=lambda x: (x["d"], x["id"]), reverse=True)

# ---------- situação dos projetos de vereadores ----------
meus = sorted({m for v in autoria.values() for m in v if tipo(m) in ROTULO and m not in da_prefeitura})
curta = lambda d: "/".join(reversed(d.split("-")))
def situacao(i):
    if i in rejeitado: return "fora", "Rejeitado em plenário", ""
    if i in normas:
        n = normas[i]; num = re.sub(r"\D", "", str(n["numero"]))
        nome = "Lei Complementar" if "omplementar" in n["__str__"] else "Emenda à Lei Orgânica" if "menda" in n["__str__"] else "Lei"
        return "lei", f"Virou {nome} nº {num[:-3] + '.' if len(num) > 3 else ''}{num[-3:]}, de {n['ano']}", f"{SITE}norma/{n['id']}"
    if i in aprovado: return "and", f"Aprovado pela Câmara em {curta(aprovado[i])}", ""
    if not materias[i]["em_tramitacao"]: return "fora", "Tramitação encerrada", ""
    return "and", "Em tramitação", ""
sit = {i: situacao(i) for i in meus}
projetos = {i: {"r": rotulo(i), "t": titulo(i), "d": materias[i]["data_apresentacao"], "s": sit[i][0], "st": sit[i][1],
                **({"lei": sit[i][2]} if sit[i][2] else {}), "n": len(assinam[i])} for i in meus}

# ---------- perfis ----------
perfis = []
(AQUI / "fotos").mkdir(exist_ok=True)
for m in D["mandatos"]:
    if not vale(m["data_inicio_mandato"], m["data_fim_mandato"]): continue
    k = m["parlamentar"]; q = P[k]
    fil = max((f for f in D["filiacoes"] if f["parlamentar"] == k and not f["data_desfiliacao"]), key=lambda f: f["data"], default=None)
    foto = AQUI / "fotos" / f"{k}.jpg"
    if not foto.exists() and q["fotografia"]:
        subprocess.run(["curl", "-sSf", "-m", "60", "-o", str(foto), q["fotografia"].replace("http://", "https://")])
    fora = str(k) in CUR["fora"]
    conta = collections.Counter(OUTRAS.get(tipo(x), "") for x in autoria[k])
    nome = CUR["nomes"].get(str(k), nome_proprio(q["nome_parlamentar"]))
    perfis.append({"id": k, "nome": nome, "completo": re.sub(r" (?:D[aeo]s?|E)(?= )", lambda x: x[0].lower(), nome_proprio(q["nome_completo"])), "sexo": q["sexo"],
        "partido": CUR["partidos"].get(str(k)) or (partidos[fil["partido"]]["sigla"] if fil else ""), "partidoNome": partidos[fil["partido"]]["nome"] if fil else CUR["partidos"].get(str(k), ""),
        "foto": f"vereadores/fotos/{k}.jpg" if foto.exists() else "", "url": f"{SITE}parlamentar/{k}", "bio": CUR["bios"].get(str(k), ""),
        "ativo": not fora, "estado": CUR["fora"].get(str(k)) or CUR.get("avisos", {}).get(str(k), ""), "suplente": not m["titular"] or k in CUR.get("suplentes", []), "desde": m["data_inicio_mandato"],
        "mesa": no_genero(na_mesa[k], q["sexo"]) if k in na_mesa else "", "mesaNova": no_genero(futuro[k], q["sexo"]) if k in futuro else "",
        "comissoes": sorted([no_genero(c, q["sexo"]), n] for n, c in em_comissao[k].items()),
        "autor": sorted((i for i in autoria[k] if i in projetos), key=lambda i: (projetos[i]["d"], i), reverse=True),
        "outras": {x: conta[x] for x in ("eme", "ind", "moc", "req")}})
perfis.sort(key=lambda p: unicodedata.normalize("NFD", p["nome"]).encode("ascii", "ignore").lower())

# ---------- conferência e gravação ----------
ativos = len([p for p in perfis if p["ativo"]])
if ativos != C["cadeiras"]:
    sys.exit(f"vereadores.js NÃO foi atualizado: {ativos} vereadores em exercício (a Câmara tem {C['cadeiras']})")
if C["votos"] and not votacoes: sys.exit("vereadores.js NÃO foi atualizado: nenhuma votação nominal")
dados = {"atualizado": HOJE, "fonte": "Sistema da Câmara (SAPL)", "fonteUrl": SITE, "materia": SITE + "materia/", "mesaNova": nova.get("inicio", "") if futuro else "", "mesaNovaFonte": nova.get("fonte", "") if futuro else "",
         "semNome": sem_nome, "temSexo": all(p["sexo"] for p in perfis), "perfis": perfis, "projetos": projetos, "votacoes": votacoes}
linhas = ",\n".join(f"{json.dumps(k)}:" + (("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in v) + "\n]") if isinstance(v, list)
    else json.dumps(v, ensure_ascii=False, separators=(",", ":"))) for k, v in dados.items())
(AQUI.parent / "vereadores.js").write_text(f"/* Gerado por vereadores/gerar.py com dados do SAPL da Câmara de {C['cidade']}. Não edite à mão. */\nconst PERFIS = {{\n" + linhas + "\n};\n", encoding="utf-8")
print(f"{C['cidade']}: {len(perfis)} perfis, {len(projetos)} projetos, {len(votacoes)} votações nominais, {sem_nome} sem registro nominal.")
for p in perfis: print("  ", p["id"], p["nome"], "|", p["partido"], "|", p["mesa"], "|", p["mesaNova"], "| comissões", len(p["comissoes"]), "| projetos", len(p["autor"]), "| foto", bool(p["foto"]), p["outras"])
