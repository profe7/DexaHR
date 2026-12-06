FROM golang:1.25-bookworm AS build
RUN git clone --depth 1 --branch RELEASE.2025-08-13T08-35-41Z https://github.com/minio/mc.git /src
WORKDIR /src
RUN CGO_ENABLED=0 go build -o /out/mc .

FROM debian:bookworm-slim
COPY --from=build /out/mc /usr/local/bin/mc
