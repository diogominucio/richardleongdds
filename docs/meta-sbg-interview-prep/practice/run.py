#!/usr/bin/env python3
"""Cria o dataset de prática e abre um REPL de SQL.

    pip install duckdb
    python3 run.py            # constrói o banco + REPL interativo
    python3 run.py -c "SELECT ..."   # roda uma query e sai
    python3 run.py --rebuild  # recria do zero

Dica de treino: rode SEM olhar solucoes.sql. Dê a si mesmo 45 minutos
e narre o raciocínio em voz alta, como na entrevista de verdade.
"""
import os
import sys

import duckdb

HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(HERE, "prep.db")
SETUP = os.path.join(HERE, "setup_dataset.sql")

TABELAS = """
Tabelas disponíveis
-------------------
users(user_id, country, account_type, signup_date, primary_surface)
notif_sends(send_id, user_id, ds, notif_type, channel, sent_at)
notif_events(send_id, user_id, ds, event_type, event_ts)
    event_type in ('delivered','viewed','clicked','dismissed')
notif_settings(ds, user_id, channel, is_enabled)   -- snapshot DIÁRIO
Janela: ds de 2026-06-01 a 2026-07-31.

Comandos: .tabelas  .schema <tabela>  .sair
"""


def build(con):
    with open(SETUP) as fh:
        con.execute(fh.read())


def main():
    rebuild = "--rebuild" in sys.argv
    if rebuild and os.path.exists(DB):
        os.remove(DB)
    fresh = not os.path.exists(DB)
    con = duckdb.connect(DB)
    if fresh:
        print("Construindo dataset...")
        build(con)
        print("Pronto.")

    if "-c" in sys.argv:
        sql = sys.argv[sys.argv.index("-c") + 1]
        rodar(con, sql)
        return

    print(TABELAS)
    buf = ""
    while True:
        try:
            linha = input("sql> " if not buf else "  ..> ")
        except (EOFError, KeyboardInterrupt):
            print()
            break
        cmd = linha.strip()
        if cmd in (".sair", ".exit", ".quit"):
            break
        if cmd == ".tabelas":
            print(TABELAS)
            continue
        if cmd.startswith(".schema"):
            alvo = cmd.split(maxsplit=1)[1] if " " in cmd else ""
            rodar(con, f"DESCRIBE {alvo}" if alvo else "SHOW TABLES")
            continue
        buf += linha + "\n"
        if ";" not in linha:
            continue
        rodar(con, buf)
        buf = ""


def rodar(con, sql):
    try:
        cur = con.execute(sql)
        cols = [d[0] for d in cur.description] if cur.description else []
        linhas = cur.fetchall()
    except Exception as exc:  # noqa: BLE001 — REPL: mostrar e seguir
        print(f"erro: {exc}")
        return
    if not cols:
        return
    visiveis = linhas[:200]
    larguras = [max([len(str(c))] + [len(str(l[i])) for l in visiveis])
                for i, c in enumerate(cols)]
    print(" | ".join(str(c).ljust(w) for c, w in zip(cols, larguras)))
    print("-+-".join("-" * w for w in larguras))
    for linha in visiveis:
        print(" | ".join(str(v).ljust(w) for v, w in zip(linha, larguras)))
    if len(linhas) > 200:
        print(f"... {len(linhas) - 200} linhas omitidas")
    print(f"({len(linhas)} linhas)")


if __name__ == "__main__":
    main()
