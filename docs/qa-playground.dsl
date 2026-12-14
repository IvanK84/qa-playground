workspace "QA Playground" "AI-assisted test creation and verification: requirements -> scenarios -> tests -> CI" {

    model {
        !impliedRelationships false

        # ---------- People ----------
        qa = person "QA Engineer" "Writes requirements, reviews everything the AI produces, owns the tests."

        # ---------- External systems ----------
        claude = softwareSystem "Claude Code" "AI coding assistant (CLI) that reads skills, requirements and code, and drafts scenarios and tests." "External,AI"
        mcp = softwareSystem "Playwright MCP Server" "Lets the AI drive a real browser and read accessibility snapshots, so locators come from the live app." "External,AI"
        todomvc = softwareSystem "TodoMVC Demo" "Public demo web app (demo.playwright.dev/todomvc) used as the UI under test." "External"
        booker = softwareSystem "Restful-booker API" "Public demo REST API used for API tests and as the data source for DB checks." "External"
        github = softwareSystem "GitHub" "Hosts the public repository and runs GitHub Actions." "External"

        # ---------- The system in scope ----------
        playground = softwareSystem "QA Playground" "Small test framework: UI, API and DB checks with shared design, plus an AI-assisted path from requirements to tests." {

            requirements = container "Requirements" "User stories with numbered acceptance criteria (FLT-1, FLT-2 ...), an id-prefix per feature, and the scenario registry." "Markdown (requirements/)" "Document"
            skills = container "AI Skills & Project Memory" "CLAUDE.md and skills (scenario-writer, test writer, test reviewer) that encode repo conventions and the review checklist." "Markdown (CLAUDE.md, .claude/skills)" "Document"
            scenarios = container "Scenarios" "Given-When-Then scenarios per requirement file; status drafted -> reviewed (set only by a human)." "Markdown (scenarios/)" "Document"

            tests = container "Test Suite" "UI, API and DB tests with fixtures, page components and cleanup; run in parallel; tagged with AC IDs." "Playwright Test, TypeScript" {
                uiSpecs = component "UI Specs" "TodoMVC tests: add, complete, delete, filters." "Playwright Test"
                apiSpecs = component "API Specs" "Booking create / read / update / delete, plus negative cases." "Playwright Test"
                dbSpecs = component "DB Specs" "Load API data into SQLite, verify fields and data-quality rules." "Playwright Test"
                fixtures = component "Fixtures" "Inject page components, API client, auth token, booking factory and DB; clean up created data after each test." "Playwright base.extend"
                pageComponents = component "Page Components" "Header, Main and Footer components with role-based locators." "TypeScript"
                bookingClient = component "Booking Client" "One method per Restful-booker endpoint; returns raw responses." "TypeScript, APIRequestContext"
                testData = component "Test Data Builder" "Builds valid bookings with overrides." "TypeScript"
                bookingDb = component "BookingDB" "In-memory SQLite wrapper with data-quality queries (invalid dates, prices, duplicates)." "better-sqlite3"
            }

            checker = container "Coverage Checker" "Fails the build if an AC has no test, a tag has no AC, or a tag points at a retired AC." "Node.js, TypeScript (scripts/)"
            ci = container "CI Pipeline" "Runs the UI, API and DB projects and the coverage check on every push and pull request; uploads the HTML report." "GitHub Actions workflow"
        }

        # ---------- Relationships: system level (System Context view) ----------
        qa -> playground "Writes requirements, reviews AI output, runs tests"
        qa -> claude "Asks for scenarios and test drafts"
        claude -> playground "Reads requirements and skills; writes draft scenarios and tests"
        claude -> mcp "Calls browser tools"
        mcp -> todomvc "Drives a real browser"
        playground -> todomvc "UI tests"
        playground -> booker "API tests"
        playground -> github "Hosted on; CI runs on"

        # ---------- Relationships: container level ----------
        qa -> requirements "Writes stories and numbered ACs"
        qa -> scenarios "Reviews and approves" "" "Review"
        qa -> tests "Reviews and corrects AI-drafted tests" "" "Review"

        claude -> skills "Loads instructions and conventions"
        claude -> requirements "Reads ACs"
        claude -> scenarios "Writes draft scenarios"
        claude -> tests "Writes draft tests tagged @FLT-n"

        checker -> requirements "Reads AC IDs"
        checker -> tests "Reads AC tags"
        ci -> tests "Runs UI, API and DB projects"
        ci -> checker "Runs the coverage check"

        tests -> todomvc "UI tests"
        tests -> booker "API tests"

        # ---------- Relationships: component level ----------
        uiSpecs -> fixtures "Use"
        apiSpecs -> fixtures "Use"
        dbSpecs -> fixtures "Use"
        fixtures -> pageComponents "Create"
        fixtures -> bookingClient "Create"
        fixtures -> testData "Use"
        fixtures -> bookingDb "Create and close"
        bookingClient -> booker "Calls the REST API"
        pageComponents -> todomvc "Drives the page"
    }

    views {
        systemContext playground "SystemContext" "QA Playground and the systems around it." {
            include *
            autolayout lr
        }

        container playground "Containers" "What the repository is made of and who uses it." {
            include *
            autolayout lr
        }

        component tests "TestSuite" "Inside the Test Suite: specs, fixtures and the layers they use." {
            include *
            autolayout lr
        }

        dynamic playground "AiWorkflow" "How a requirement becomes reviewed, traceable tests." {
            qa -> requirements "1. Writes story and numbered ACs"
            qa -> claude "2. Asks for scenarios"
            claude -> skills "3. Loads scenario-writer skill"
            claude -> requirements "4. Reads ACs, stops on missing prefix or vague AC"
            claude -> scenarios "5. Writes draft Given-When-Then scenarios"
            qa -> scenarios "6. Reviews and marks as reviewed"
            claude -> mcp "7. Explores the live app"
            mcp -> todomvc "8. Reads accessibility snapshots"
            claude -> tests "9. Writes draft tests tagged @FLT-n"
            qa -> tests "10. Reviews and corrects"
            ci -> tests "11. Runs the tests"
            ci -> checker "12. Runs the coverage check"
            checker -> requirements "13. Reads AC IDs"
            checker -> tests "14. Reads tags: every AC covered?"
            autolayout lr
        }

        styles {
            element "Person" {
                shape Person
                background #1f4e79
                color #ffffff
            }
            element "Software System" {
                background #2f6fa7
                color #ffffff
            }
            element "External" {
                background #8a8f98
                color #ffffff
            }
            element "AI" {
                shape Robot
                background #6b4fbb
                color #ffffff
            }
            element "Container" {
                background #3f8fd2
                color #ffffff
            }
            element "Document" {
                shape Folder
            }
            element "Component" {
                background #85bbf0
                color #000000
            }
            relationship "Relationship" {
                thickness 2
            }
            relationship "Review" {
                color #2e7d32
                thickness 4
            }
        }
    }
}
