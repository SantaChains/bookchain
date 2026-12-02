#!/usr/bin/env bash
# 本地 llama.cpp 服务启动器（bookchain 翻译工作流）
# 用法：bash scripts/serve-llama.sh
# 停止：Ctrl+C 或 kill $(cat .llama.pid)
# 可选环境变量覆盖：LLAMA_MODEL_PATH / LLAMA_PORT / LLAMA_CTX / LLAMA_NGL

set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODEL="${LLAMA_MODEL_PATH:-D:/Soft/SCOOP/persist/llama.cpp/models/Qwen3-8B-Q4_K_M.gguf}"
PORT="${LLAMA_PORT:-8080}"
CTX="${LLAMA_CTX:-12288}"
NGL="${LLAMA_NGL:-99}"

if ! command -v llama-server >/dev/null 2>&1; then
  echo "错误：找不到 llama-server，请先把 llama.cpp 加入 PATH（scoop install llama.cpp）。" >&2
  exit 1
fi
if [ ! -f "$MODEL" ]; then
  echo "错误：模型文件不存在：$MODEL" >&2
  echo "设置 LLAMA_MODEL_PATH 指向你的 GGUF 文件。" >&2
  exit 1
fi

echo "启动 llama-server：模型=$(basename "$MODEL") 端口=$PORT 上下文=$CTX GPU层=$NGL"
cd "$ROOT"
exec llama-server -m "$MODEL" -ngl "$NGL" -c "$CTX" --port "$PORT" --no-webui --host 127.0.0.1 --reasoning off
