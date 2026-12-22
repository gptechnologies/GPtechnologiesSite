#!/bin/zsh
set -e
cd "${0:A:h}"
url=http://127.0.0.1:3081/
if curl -sf --max-time 2 "${url}pilot" | grep -q '"csrf"'; then
  open "$url"
  exit
fi
if ! command -v node >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  source "$HOME/.nvm/nvm.sh"
fi
if [[ ! -f .env ]]; then
  echo "Set up the private .env file as described in README.md before starting."
  exit 1
fi
if [[ ! -d node_modules/openai || ! -d node_modules/ws ]]; then
  npm ci --ignore-scripts
fi
(
  for i in {1..20}; do
    if curl -sf --max-time 1 "${url}pilot" | grep -q '"csrf"'; then
      open "$url"
      break
    fi
    sleep 1
  done
) &
echo "Keep this window open while testing. Press Control-C to stop."
exec node --env-file=.env setup.mjs
