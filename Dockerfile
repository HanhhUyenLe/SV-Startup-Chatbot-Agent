# Use Python 3.10 slim image for ARM64 architecture
FROM --platform=linux/arm64 python:3.10-slim

# Set working directory inside the container
WORKDIR /app

# Install system dependencies required for Python packages
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    software-properties-common \
    git \
    && rm -rf /var/lib/apt/lists/*

# Copy only requirements.txt first to leverage Docker caching
COPY requirements.txt ./

# Install Python dependencies from requirements.txt
RUN pip3 install --no-cache-dir -r requirements.txt

# Create necessary directories for the application
RUN mkdir -p static static/css static/js static/images templates documents resources/images

# Copy the rest of the application files into the container
COPY . .

# Define environment variables (values will be set at runtime)
ENV COHERE_API_KEY=""
ENV ELEVENLABS_API_KEY=""
ENV PINECONE_API_KEY=""
ENV PINECONE_INDEX_NAME=""
ENV BRAVE_API_URL=""
ENV BRAVE_API_KEY=""
ENV API_URL=""
ENV API_KEY=""
ENV API_MODEL=""
ENV ELEVENLABS_VOICE_ID=""
ENV ELEVENLABS_MODEL=""

# Expose the port that Flask will run on
EXPOSE 8501

# Command to run the Flask application
CMD ["python", "app.py"]