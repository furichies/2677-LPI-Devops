FROM registry.access.redhat.com/ubi9/ubi-minimal:latest

LABEL org.opencontainers.image.title="podtest" \
      org.opencontainers.image.description="Imagen de diagnostico de red: bash, curl, ping, ss, ip" \
      org.opencontainers.image.version="1.0"

RUN microdnf install -y iputils iproute && microdnf clean all

CMD ["/bin/bash"]
