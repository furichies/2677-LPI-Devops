# Build y publicación de las imágenes del curso.
# Un único repositorio por registro, con un tag por aplicación:
#   quay.io/ricardo_instructor_formacion/cooperativa-web:<app>-<version>
#   docker.io/richifor/cooperativa-web:<app>-<version>

VERSION ?= 1.0
QUAY    ?= quay.io/ricardo_instructor_formacion/cooperativa-web
HUB     ?= docker.io/richifor/cooperativa-web
APPS    := web tcp rootcheck job client

.PHONY: build push all clean $(addprefix build-,$(APPS)) $(addprefix push-,$(APPS))

all: build push

build: $(addprefix build-,$(APPS))

build-web:
	docker build --build-arg VERSION=$(VERSION) -t $(QUAY):web-$(VERSION) -t $(HUB):web-$(VERSION) ./cooperativa-web
build-tcp:
	docker build -t $(QUAY):tcp-$(VERSION) -t $(HUB):tcp-$(VERSION) ./cooperativa-tcp
build-rootcheck:
	docker build -t $(QUAY):rootcheck-$(VERSION) -t $(HUB):rootcheck-$(VERSION) ./cooperativa-rootcheck
build-job:
	docker build -t $(QUAY):job-$(VERSION) -t $(HUB):job-$(VERSION) ./cooperativa-job
build-client:
	docker build -t $(QUAY):client-$(VERSION) -t $(HUB):client-$(VERSION) ./cooperativa-client

push: $(addprefix push-,$(APPS))

push-web:
	docker push $(QUAY):web-$(VERSION)
	docker push $(HUB):web-$(VERSION)
push-tcp:
	docker push $(QUAY):tcp-$(VERSION)
	docker push $(HUB):tcp-$(VERSION)
push-rootcheck:
	docker push $(QUAY):rootcheck-$(VERSION)
	docker push $(HUB):rootcheck-$(VERSION)
push-job:
	docker push $(QUAY):job-$(VERSION)
	docker push $(HUB):job-$(VERSION)
push-client:
	docker push $(QUAY):client-$(VERSION)
	docker push $(HUB):client-$(VERSION)

clean:
	-docker rmi $(QUAY):web-$(VERSION) $(QUAY):tcp-$(VERSION) $(QUAY):rootcheck-$(VERSION) $(QUAY):job-$(VERSION) $(QUAY):client-$(VERSION)
	-docker rmi $(HUB):web-$(VERSION) $(HUB):tcp-$(VERSION) $(HUB):rootcheck-$(VERSION) $(HUB):job-$(VERSION) $(HUB):client-$(VERSION)