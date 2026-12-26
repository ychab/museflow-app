.DEFAULT_GOAL := help

# The API the app calls, compiled into it. Another one: make run VITE_API_URL=http://127.0.0.1:8010
export VITE_API_URL ?= http://127.0.0.1:8000


################
# Help
################

.PHONY: help
help:
	@grep -E '^[a-zA-Z0-9 -]+:.*## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


##############
# Dependencies
##############

.PHONY: install outdated

install:  ## Install Node.js, the dependencies exactly as locked, and the git hooks
	pnpm install --frozen-lockfile
	git config core.hooksPath .githooks

outdated:  ## List outdated dependencies
	pnpm outdated


#####
# App
#####

.PHONY: run build preview

run:  ## Run the app with live reload: http://127.0.0.1:3000
	pnpm exec vite

build:  ## Build the static files into dist/
	pnpm exec vite build

preview: build  ## Build, then serve the production files: http://127.0.0.1:3000
	pnpm exec vite preview


#####
# API
#####

.PHONY: api-sync

api-sync:  ## Fetch the API's schema at api/BACKEND_SHA and generate the client and the mocks
	./scripts/api-sync.sh


#########
# Quality
#########

.PHONY: lint format test

lint:  ## Check the types, the lint rules, the layers, the format and the generated API client
	pnpm exec tsc -b
	pnpm exec oxlint
	pnpm exec depcruise src --output-type err-long
	pnpm exec oxfmt --check
	./scripts/api-check.sh

format:  ## Fix what the linter can fix, and format
	pnpm exec oxlint --fix
	pnpm exec oxfmt

test:  ## Run the unit tests: 100% coverage or it fails
	pnpm exec vitest run --coverage
