.PHONY: push build up setup down logs migrate superuser shell build-image run-image remove-image

BACKEND_IMAGE = nxttrendz-backend
FRONTEND_IMAGE = nxttrendz-frontend

DOCKER_ID = leela171
BACKEND = nxttrendz-backend
FRONTEND = nxttrendz-frontend
VERSION = v1
LATEST = latest

build:
	docker compose build

up:
	docker compose up -d --build

setup:
	docker compose up -d --build
	docker compose exec backend python manage.py migrate

down:
	docker compose down

logs:
	docker compose logs -f backend

migrate:
	docker compose exec backend python manage.py migrate

superuser:
	docker compose exec backend python manage.py createsuperuser

shell:
	docker compose exec backend bash

build-image:
	docker build -t $(BACKEND) ./backend

run-image:
	docker run $(BACKEND)

remove-image:
	docker rmi $(BACKEND)

push:
	docker tag $(BACKEND) $(DOCKER_ID)/$(BACKEND):$(VERSION)
	docker tag $(BACKEND) $(DOCKER_ID)/$(BACKEND):$(LATEST)
	docker push $(DOCKER_ID)/$(BACKEND):$(VERSION)
	docker push $(DOCKER_ID)/$(BACKEND):$(LATEST)

	docker tag $(FRONTEND) $(DOCKER_ID)/$(FRONTEND):$(VERSION)
	docker tag $(FRONTEND) $(DOCKER_ID)/$(FRONTEND):$(LATEST)
	docker push $(DOCKER_ID)/$(FRONTEND):$(VERSION)
	docker push $(DOCKER_ID)/$(FRONTEND):$(LATEST)