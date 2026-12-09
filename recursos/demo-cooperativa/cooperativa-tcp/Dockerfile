FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY main.go ./
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags "-s -w" -o /out/app .

FROM scratch
COPY --from=build /out/app /app
USER 1001
EXPOSE 2023
ENTRYPOINT ["/app"]