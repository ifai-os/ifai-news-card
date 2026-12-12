FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . ./
RUN npm run build

FROM nginx:1.27-alpine AS production
# 官方镜像启动时把 templates 里的 ${LLM_BASE_URL}、${LLM_API_KEY} 换成环境变量，写到 conf.d。
COPY docker/templates /etc/nginx/templates
ENV NGINX_ENVSUBST_FILTER=^LLM_
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
