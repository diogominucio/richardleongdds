#!/usr/bin/env bash
# Monta a pasta bundle/ a partir dos documentos do guia de preparação.
# Rode a partir de docs/central-de-entrevistas/ depois de editar qualquer
# documento original, para manter o pacote do projeto em sincronia.
set -euo pipefail

GUIA="../meta-sbg-interview-prep"
PROT="../protocolo-preparacao"   # existe apenas na branch do protocolo
DEST="bundle"

copiar() {  # copiar <origem> <destino>
  if [ -f "$1" ]; then cp "$1" "$DEST/$2"; echo "  ok  $2"
  else echo "  --  $2 (origem ausente: $1)"; fi
}

echo "Montando $DEST/"
copiar "$GUIA/07-star-do-diogo.md"                  02-historias-star.md
copiar "$GUIA/02-analysis.md"                       04-framework-analysis.md
copiar "$GUIA/03-growth-ideation.md"                05-framework-ideation.md
copiar "$GUIA/01-ai-native-sql.md"                  06-framework-sql.md
copiar "$GUIA/04-execution-influence.md"            07-framework-comportamental.md
copiar "$GUIA/05-meta-b2b-contexto.md"              08-contexto-meta-b2b.md
copiar "$PROT/README.md"                            09-protocolo-fisico.md
echo "Feito. 01, 03 e 10 são mantidos à mão."
