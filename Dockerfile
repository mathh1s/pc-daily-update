FROM node:24-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM golang:1.27-alpine AS server
WORKDIR /src
COPY go.mod main.go ./
COPY internal/ internal/
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/pc-daily-update .
RUN mkdir /out/data

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=server /out/pc-daily-update /pc-daily-update
# A new volume takes over this owner, otherwise nonroot can't write to it
COPY --from=server --chown=nonroot:nonroot /out/data /data
COPY --from=web /web/dist /web
ENV DATA_DIR=/data WEB_DIR=/web
VOLUME /data
EXPOSE 8080
ENTRYPOINT ["/pc-daily-update"]
