.DEFAULT_GOAL := help

# The API the app calls, compiled into it. Another one: make run VITE_API_URL=http://127.0.0.1:8010
export VITE_API_URL ?= http://127.0.0.1:8000

# Astro, which builds the documentation, reports its use otherwise
export ASTRO_TELEMETRY_DISABLED = 1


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

install:  ## Install Node.js, the dependencies exactly as locked, the test browser and the git hooks
	pnpm install --frozen-lockfile
	pnpm exec playwright install chromium
	git config core.hooksPath .githooks

outdated:  ## List outdated dependencies
	pnpm outdated -r


#####
# App
#####

.PHONY: run demo build preview

run:  ## Run the app with live reload: http://127.0.0.1:3000
	pnpm exec vite

demo:  ## Try the app by hand: starts an offline backend, with an account that is ready
	./scripts/demo.sh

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

.PHONY: lint format

lint:  ## Check the types, the lint rules, the layers, what nothing uses, the format, the generated API client and the docs
	# Astro writes the types of its virtual modules, which oxlint reads: a fresh clone has none
	pnpm --filter museflow-docs exec astro sync
	pnpm exec tsc -b
	pnpm exec oxlint
	pnpm exec depcruise src --output-type err-long
	pnpm exec knip
	pnpm exec oxfmt --check
	./scripts/api-check.sh
	$(MAKE) --no-print-directory docs-build

format:  ## Fix what the linter can fix, and format
	pnpm exec oxlint --fix
	pnpm exec oxfmt


#######
# Tests
#######

.PHONY: test test-unit e2e e2e-down coverage

test: test-unit e2e coverage  ## Run the unit and the e2e tests: 100% coverage together, or it fails

test-unit:  ## Run the unit tests, in seconds
	rm -f coverage/raw/unit-*.json
	pnpm exec vitest run

e2e:  ## Run the browser tests on the real stack (KEEP_STACK=1 leaves it running)
	./scripts/e2e.sh

e2e-down:  ## Stop the e2e stack and drop its data
	./scripts/backend.sh e2e-down

coverage:  ## Add up the coverage of the last runs, in coverage/index.html, and check it is 100%
	@test -f coverage/raw/e2e-baseline.json || { echo "No e2e coverage: run make e2e first."; exit 1; }
	pnpm exec nyc report --temp-dir coverage/raw --reporter text --reporter html --reporter lcovonly --check-coverage \
		--statements 100 --branches 100 --functions 100 --lines 100


######
# Docs
######

.PHONY: docs-serve docs-build

docs-serve:  ## Serve the documentation with live reload: http://127.0.0.1:3002/museflow-app/
	pnpm --filter museflow-docs dev

docs-build:  ## Build the documentation, a broken link fails it
	pnpm --filter museflow-docs build
