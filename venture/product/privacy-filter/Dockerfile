FROM node:24-slim

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev

# Pre-bake openai/privacy-filter weights into image so cold starts never download at runtime
RUN node -e "import('@huggingface/transformers').then(m => m.pipeline('token-classification', 'openai/privacy-filter', { dtype: 'q4' }))"

COPY src ./src
EXPOSE 8080
CMD ["node", "--experimental-strip-types", "src/server.ts"]
