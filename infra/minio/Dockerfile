FROM golang:1.25-bookworm AS build
RUN git clone --depth 1 --branch RELEASE.2025-10-15T17-29-55Z https://github.com/minio/minio.git /src
WORKDIR /src
RUN CGO_ENABLED=0 go build -o /out/minio .

FROM debian:bookworm-slim
COPY --from=build /out/minio /usr/local/bin/minio
ENTRYPOINT ["minio"]
