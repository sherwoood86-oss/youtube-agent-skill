#!/usr/bin/env bash
# Круглосуточная трансляция ролика на YouTube по кругу, без остановки.
# Если связь оборвётся, эфир сам перезапустится через 5 секунд.
#
# Запуск:
#   export YT_KEY="ключ-трансляции-из-YouTube-Studio"
#   ./stream-rain.sh                 # транслирует rain-loop-stream.mp4
#   ./stream-rain.sh другой.mp4      # или любой другой ролик
#
# Остановить: Ctrl+C (дважды, если перезапуск уже начался).

VIDEO="${1:-rain-loop-stream.mp4}"

if [ -z "$YT_KEY" ]; then
  echo "Нет ключа трансляции. Сначала выполни: export YT_KEY=\"твой_ключ\"" >&2
  exit 1
fi
if [ ! -f "$VIDEO" ]; then
  echo "Не найден файл: $VIDEO" >&2
  exit 1
fi

trap 'echo "Остановлено."; exit 0' INT TERM

while true; do
  echo "$(date '+%F %T') Запускаю эфир: $VIDEO"
  # -re: отдавать с обычной скоростью; -stream_loop -1: крутить по кругу бесконечно;
  # Видео копируется как есть (файл уже подготовлен под YouTube), перекодируется только звук,
  # поэтому компьютер почти не нагружается.
  ffmpeg -hide_banner -loglevel warning -re -stream_loop -1 -i "$VIDEO" \
    -c:v copy -c:a aac -b:a 160k -ar 48000 -f flv "rtmps://a.rtmps.youtube.com:443/live2/$YT_KEY"
  echo "$(date '+%F %T') Эфир прервался, перезапуск через 5 секунд..."
  sleep 5
done
