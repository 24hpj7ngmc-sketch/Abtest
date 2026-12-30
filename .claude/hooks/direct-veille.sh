#!/bin/bash
# Le Direct ne s'arrête plus (30/12, avec son accord) : à chaque message et à chaque outil, le programme qui signale les fichiers au centre de contrôle
# est relancé s'il est mort (machine redémarrée, pause). Quelques millièmes de seconde, sans un mot ; il ne relance que ce qui était en route, rien d'autre.
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
for v in /tmp/direct-*.direct/suivi.verrou /tmp/direct-*.direct/modele.verrou; do
  [ -f "$v" ] || continue
  j="${v%.verrou}.json"
  [ -f "$j" ] && ! grep -q '"fini"' "$j" && grep -q '"dossier"' "$j" || continue
  if flock -n "$v" true 2>/dev/null; then
    (setsid python3 "${CLAUDE_PROJECT_DIR:-.}/dessin/direct_guetteur.py" --reveiller >/dev/null 2>&1 </dev/null &)
    break
  fi
done
exit 0
