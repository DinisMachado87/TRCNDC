FROM python:3.13-slim
WORKDIR /app

# PYTHONDONTWRITEBYTECODE: no .pyc files, which would be written into the bind-mounted source.
# PYTHONUNBUFFERED: stdout goes straight to compose's log instead of sitting in a buffer.
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN chmod +x /app/entrypoint.sh

ENTRYPOINT ["sh", "/app/entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--reload"]

