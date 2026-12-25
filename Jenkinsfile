// Runs on the local Windows Jenkins (http://localhost:8081).
// The job must have "Lightweight checkout" turned off: Jenkins then remembers the last main
// commit it built and compares it with GitHub when a push arrives.
pipeline {
    agent any

    parameters {
        choice(
            name: 'BRANCH',
            choices: ['main', 'ai-tests'],
            description: 'ai-tests runs only the unit and integration tests and never deploys.'
        )
    }

    triggers {
        githubPush()
    }

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '30'))
        timestamps()
    }

    environment {
        JAVA_HOME = 'C:\\Program Files\\Java\\jdk-21.0.10'
        // Line coverage in percent, with at most one decimal. A build below it is not deployed.
        COVERAGE_TARGET = '85'
        // OpsBridge runs on this machine; the id is the PVC project profile in OpsBridge.
        OPSBRIDGE_REPORT_URL = 'http://localhost:8082/api/projects/84375b5d-04ff-46c5-81ae-aa8078ee3c16/ai-tests/report'
    }

    stages {
        stage('Checkout') {
            steps {
                // The workspace is reused; an old log would be reported as the reason of this build.
                bat 'if exist maven.log del maven.log'
                script {
                    // poll: false keeps pushes to ai-tests from starting a build.
                    def source = checkout(
                        poll: false,
                        scm: [
                            $class: 'GitSCM',
                            branches: [[name: "origin/${params.BRANCH}"]],
                            userRemoteConfigs: scm.userRemoteConfigs
                        ]
                    )
                    env.GIT_COMMIT = source.GIT_COMMIT
                    env.IMAGE_TAG = "${source.GIT_COMMIT.substring(0, 7)}-${env.BUILD_NUMBER}"
                    currentBuild.description = "${params.BRANCH} ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Docker access') {
            steps {
                bat 'docker version'
                bat 'docker compose version'
            }
        }

        stage('Unit test') {
            steps {
                dir('PvcApp') {
                    // The limit stops an endless loop in a test written by the AI.
                    runMaven('-B -ntp clean test -Dsurefire.timeout=300')
                }
            }
            post {
                always {
                    junit 'PvcApp/target/surefire-reports/TEST-*.xml'
                }
            }
        }

        stage('Integration test') {
            environment {
                TEST_DB_URL = 'jdbc:postgresql://localhost:5483/pvc_security_test'
                DB_URL = 'jdbc:postgresql://localhost:5483/pvc_security_test'
                DB_USERNAME = 'pvc_test'
                DB_PASSWORD = 'DisposableCiDatabase123!'
                PUBLIC_APP_ORIGIN = 'http://127.0.0.1:5173'
                SAVED_QUOTES_DIR = "${env.WORKSPACE}\\PvcApp\\target\\test-quotes"
            }
            steps {
                // Start from an empty database even if an earlier build was interrupted.
                bat 'docker compose -p pvc-integration -f docker-compose.integration.yml down -v'
                bat 'docker compose -p pvc-integration -f docker-compose.integration.yml up -d --wait --wait-timeout 60'
                withEnv(["JWT_SECRET=${randomKey()}"]) {
                    dir('PvcApp') {
                        runMaven('-B -ntp verify -DskipUnitTests')
                    }
                }
                script {
                    currentBuild.description += ", line coverage ${lineCoverage()}% (target ${env.COVERAGE_TARGET}%)"
                }
            }
            post {
                always {
                    junit 'PvcApp/target/failsafe-reports/TEST-*.xml'
                    archiveArtifacts artifacts: 'PvcApp/target/site/jacoco/**', allowEmptyArchive: true
                }
                cleanup {
                    bat 'docker compose -p pvc-integration -f docker-compose.integration.yml down -v'
                }
            }
        }

        stage('Image build') {
            when {
                expression { params.BRANCH == 'main' }
            }
            steps {
                bat 'docker build --label org.opencontainers.image.revision=%GIT_COMMIT% -t pvc-backend:%IMAGE_TAG% PvcApp'
                bat 'docker build --label org.opencontainers.image.revision=%GIT_COMMIT% -t pvc-frontend:%IMAGE_TAG% ReactProject1'
            }
        }

        stage('Test environment') {
            when {
                expression { params.BRANCH == 'main' }
            }
            steps {
                // These values are valid for this build only and are removed with the environment.
                writeFile file: 'pvc-test.env', text: [
                    "IMAGE_TAG=${env.IMAGE_TAG}",
                    'WEB_PORT=5183',
                    'DB_USERNAME=pvc_test',
                    "DB_PASSWORD=${randomKey()}",
                    "JWT_SECRET=${randomKey()}",
                    'INITIAL_ADMIN_USERNAME=test_admin',
                    'INITIAL_ADMIN_PASSWORD=InitialAdminTest123!'
                ].join('\n')
                bat 'docker compose -p pvc-test --env-file pvc-test.env -f docker-compose.local.yml down -v'
                bat 'docker compose -p pvc-test --env-file pvc-test.env -f docker-compose.local.yml up -d --wait --wait-timeout 180'
                bat 'curl --fail --silent --show-error --output NUL http://localhost:5183/api/actuator/health'
            }
        }

        stage('E2E test') {
            when {
                expression { params.BRANCH == 'main' }
            }
            steps {
                // Selenium opens Chrome against pvc-test; its defaults match the values above.
                dir('PvcApp') {
                    runMaven('-B -ntp -f ..\\E2eTests\\pom.xml clean test')
                }
            }
            post {
                always {
                    junit 'E2eTests/target/surefire-reports/TEST-*.xml'
                    // Only failed tests leave a screenshot.
                    archiveArtifacts artifacts: 'E2eTests/target/screenshots/*.png', allowEmptyArchive: true
                }
            }
        }

        stage('AI Agent test') {
            steps {
                // main: OpsBridge adds tests when the coverage is below the target.
                // ai-tests: OpsBridge decides whether these tests are merged into main.
                reportToOpsBridge('SUCCESS')
                script {
                    if (params.BRANCH == 'main' && !coverageTargetReached()) {
                        unstable("Line coverage is below ${env.COVERAGE_TARGET}%, so this build is not deployed.")
                    }
                }
            }
        }

        stage('Deploy') {
            when {
                expression { params.BRANCH == 'main' && coverageTargetReached() }
            }
            steps {
                withCredentials([file(credentialsId: 'pvc-local-env', variable: 'PVC_LOCAL_ENV')]) {
                    bat 'docker compose -p pvc-local --env-file "%PVC_LOCAL_ENV%" -f docker-compose.local.yml up -d --wait --wait-timeout 180'
                }
            }
        }

        stage('Verify') {
            when {
                expression { params.BRANCH == 'main' && coverageTargetReached() }
            }
            steps {
                bat 'curl --fail --silent --show-error --output NUL http://localhost:5190/'
                bat 'curl --fail --silent --show-error --output NUL http://localhost:5190/api/actuator/health'
            }
        }
    }

    post {
        always {
            script {
                if (fileExists('pvc-test.env')) {
                    bat 'docker compose -p pvc-test --env-file pvc-test.env -f docker-compose.local.yml logs --no-color --tail 200 > pvc-test.log 2>&1'
                    archiveArtifacts artifacts: 'pvc-test.log', allowEmptyArchive: true
                    bat 'docker compose -p pvc-test --env-file pvc-test.env -f docker-compose.local.yml down -v'
                    bat 'del pvc-test.env pvc-test.log'
                }
            }
        }
        failure {
            reportToOpsBridge('FAILURE')
        }
        aborted {
            reportToOpsBridge('ABORTED')
        }
    }
}

// 64 hexadecimal characters: a strong password and also a valid Base64 value for JWT_SECRET.
def randomKey() {
    return (UUID.randomUUID().toString() + UUID.randomUUID().toString()).replace('-', '')
}

// If Maven fails, maven.log stays in the workspace and OpsBridge gets the reason from it.
// The output appears in the build log when Maven finishes.
def runMaven(String arguments) {
    int exitCode = bat(returnStatus: true, script: "mvnw.cmd ${arguments} > \"%WORKSPACE%\\maven.log\" 2>&1")
    bat '@type "%WORKSPACE%\\maven.log"'
    if (exitCode != 0) {
        error('Maven failed. The reason is in the output above.')
    }
    bat '@del "%WORKSPACE%\\maven.log"'
}

// A closed OpsBridge marks the stage unstable but does not change the build result.
// Tests never see the report key: it is given only to curl, after they have finished.
def reportToOpsBridge(String result) {
    String reportFiles = '-F "jacocoXml=@PvcApp/target/site/jacoco/jacoco.xml" -F "indexHtml=@PvcApp/target/site/jacoco/index.html"'
    if (result != 'SUCCESS') {
        // Maven writes the reason at the end of the log.
        String log = fileExists('maven.log') ? readFile('maven.log') : ''
        if (log.length() > 50000) {
            log = log.substring(log.length() - 50000)
        }
        writeFile file: 'maven-end.log', text: log
        reportFiles = '-F "errorLog=<maven-end.log"'
    }
    catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
        withCredentials([string(credentialsId: 'opsbridge-report-key', variable: 'OPSBRIDGE_REPORT_KEY')]) {
            bat """
                @curl --fail-with-body --silent --show-error --max-time 60 ^
                 -H "X-OpsBridge-Report-Key: %OPSBRIDGE_REPORT_KEY%" ^
                 ${reportFiles} ^
                 -F "commitSha=%GIT_COMMIT%" -F "branch=%BRANCH%" -F "modulePath=PvcApp" -F "docsPath=Belgeler" ^
                 -F "coverageTarget=%COVERAGE_TARGET%" -F "result=${result}" ^
                 "%OPSBRIDGE_REPORT_URL%"
            """
        }
    }
}

def coverageTargetReached() {
    return lineCoverage().toDouble() >= env.COVERAGE_TARGET.toDouble()
}

// Unit and integration tests together, from the JaCoCo table with one row per class.
def lineCoverage() {
    int missed = 0
    int covered = 0
    def rows = readFile('PvcApp/target/site/jacoco/jacoco.csv').trim().split('\n')
    for (int i = 1; i < rows.length; i++) {
        def columns = rows[i].split(',')
        missed += columns[7].toInteger()
        covered += columns[8].toInteger()
    }
    int tenths = (covered * 1000).intdiv(missed + covered)
    return "${tenths.intdiv(10)}.${tenths % 10}"
}
