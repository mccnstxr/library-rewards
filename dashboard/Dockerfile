FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir mysql-connector-python
COPY dashboard.py .
CMD ["python", "-u", "dashboard.py"]
