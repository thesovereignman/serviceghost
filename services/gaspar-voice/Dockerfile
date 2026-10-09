FROM python:3.12-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential \
  && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY agent.json agent_config.py tools.py bot.py ./

ENV PYTHONUNBUFFERED=1
ENV HOST=0.0.0.0
ENV PIPECAT_HOST=0.0.0.0
ENV PIPECAT_PORT=7860
EXPOSE 7860

# -t webrtc = SmallWebRTC. -x skips the runner's prebuilt client UI.
# Signaling is authenticated with GASPAR_INTERNAL_SECRET (see bot.py middleware).
CMD ["python", "bot.py", "-t", "webrtc", "-x", "--host", "0.0.0.0", "--port", "7860"]
