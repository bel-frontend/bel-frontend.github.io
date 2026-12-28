#!/bin/bash
# Дэплой фронту (SPEC.md, NFR-8). Стары сайт працуе, пакуль новы збіраецца і правяраецца.
# Калі новая версія не сабралася або не адказвае, застаецца старая.
set -euo pipefail
cd "$(dirname "$0")"

NAME="${NAME:-next_container}"
PORT="${PORT:-3000}"
CHECK="$NAME-check"
OLD="$NAME-old"
swapping=false

exists() { docker container inspect "$1" >/dev/null 2>&1; }

# Чакаем да 60 с, пакуль галоўная ў кантэйнеры адкажа без памылкі
wait_ready() {
    for _ in $(seq 1 60); do
        if docker exec "$1" node -e \
            "fetch('http://127.0.0.1:3000/',{signal:AbortSignal.timeout(10000)}).then(r=>process.exit(r.ok?0:1),()=>process.exit(1))" \
            >/dev/null 2>&1; then
            return 0
        fi
        # кантэйнер упаў — чакаць няма чаго
        [ "$(docker container inspect -f '{{.State.Running}}' "$1")" = true ] || break
        sleep 1
    done
    echo "✗ $1 не адказвае. Апошнія радкі логу:" >&2
    docker logs --tail 30 "$1" >&2 || true
    return 1
}

restore_old() {
    exists "$OLD" || return 0
    docker rm -f "$NAME" >/dev/null 2>&1 || true
    docker rename "$OLD" "$NAME"
    docker start "$NAME" >/dev/null
    echo "↩ Вернута старая версія" >&2
}

# Спрацоўвае пры любым выхадзе: памылка, Ctrl+C, поспех
cleanup() {
    docker rm -f "$CHECK" >/dev/null 2>&1 || true
    if $swapping; then restore_old; fi
    # пасля поспеху застаецца :latest, пасля няўдачы вобраз не патрэбны
    docker image rm "$NAME:new" >/dev/null 2>&1 || true
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP

# Мінулы дэплой абарваўся падчас замены: вяртаем правераную версію
restore_old

echo "→ Зборка"
docker build -t "$NAME:new" .

echo "→ Праверка новай версіі"
docker rm -f "$CHECK" >/dev/null 2>&1 || true
docker run -d --name "$CHECK" "$NAME:new" >/dev/null
wait_ready "$CHECK"
docker rm -f "$CHECK" >/dev/null

echo "→ Замена"
old_image=""
if exists "$NAME"; then
    old_image="$(docker container inspect -f '{{.Image}}' "$NAME")"
    swapping=true
    docker rename "$NAME" "$OLD"
    docker stop -t 3 "$OLD" >/dev/null
fi
docker run -d -p "$PORT:3000" --name "$NAME" --restart unless-stopped "$NAME:new" >/dev/null
wait_ready "$NAME"
swapping=false

# Стары кантэйнер і яго вобраз больш не патрэбныя
docker rm -f "$OLD" >/dev/null 2>&1 || true
docker tag "$NAME:new" "$NAME:latest"
if [ -n "$old_image" ] && [ "$old_image" != "$(docker image inspect -f '{{.Id}}' "$NAME:latest")" ]; then
    docker image rm "$old_image" >/dev/null 2>&1 || true
fi
echo "✓ Гатова"
