package com.mavrista.service;

import com.mavrista.exception.BadRequestException;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class CodeExecutionService {

    private static final int TIMEOUT_SECONDS = 5;
    private static final int MAX_OUTPUT_CHARS = 16000;
    private static final Pattern JAVA_PUBLIC_CLASS = Pattern.compile("\\bpublic\\s+class\\s+([A-Za-z_][A-Za-z0-9_]*)");
    private static final Pattern JAVA_ANY_CLASS = Pattern.compile("\\bclass\\s+([A-Za-z_][A-Za-z0-9_]*)");

    public record WorkspaceFileInput(String path, String type, String content) {}

    public record RunCodeRequest(
            String language,     // java, python, javascript
            String code,         // single snippet mode
            String entryFile,    // optional active file in Codespace
            List<WorkspaceFileInput> files
    ) {}

    public record RunCodeResponse(
            boolean success,
            int exitCode,
            String language,
            String stdout,
            String stderr,
            long durationMs
    ) {}

    public RunCodeResponse run(RunCodeRequest req) {
        if (req == null) {
            throw new BadRequestException("Code run request is required.");
        }
        String lang = detectLanguage(req.language(), req.entryFile(), req.code());
        long startNs = System.nanoTime();
        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("mavrista-code-");

            if ("java".equals(lang)) {
                return runJava(tempDir, req, startNs);
            } else if ("python".equals(lang)) {
                return runPython(tempDir, req, startNs);
            } else if ("javascript".equals(lang)) {
                return runJavaScript(tempDir, req, startNs);
            }
            throw new BadRequestException("Unsupported runtime language: " + lang + ". Supported: java, python, javascript.");
        } catch (BadRequestException bre) {
            throw bre;
        } catch (Exception ex) {
            long ms = (System.nanoTime() - startNs) / 1_000_000L;
            return new RunCodeResponse(false, -1, lang, "", "Execution error: " + ex.getMessage(), ms);
        } finally {
            deleteQuietly(tempDir);
        }
    }

    private RunCodeResponse runJava(Path tempDir, RunCodeRequest req, long startNs) throws Exception {
        List<Path> javaFiles = new ArrayList<>();
        String mainClass = null;

        if (req.files() != null && !req.files().isEmpty()) {
            for (WorkspaceFileInput f : req.files()) {
                if (f == null || !"file".equalsIgnoreCase(f.type()) || f.path() == null) continue;
                String rel = sanitizeRelPath(f.path());
                if (!rel.toLowerCase(Locale.ROOT).endsWith(".java")) continue;
                Path target = tempDir.resolve(rel).normalize();
                if (!target.startsWith(tempDir)) continue;
                Files.createDirectories(target.getParent());
                String content = f.content() != null ? f.content() : "";
                Files.writeString(target, content, StandardCharsets.UTF_8);
                javaFiles.add(target);

                if (content.contains("main(String")) {
                    String clsName = extractClassName(content);
                    if (clsName != null) {
                        if (req.entryFile() != null && sanitizeRelPath(req.entryFile()).equals(rel)) {
                            mainClass = clsName;
                        } else if (mainClass == null) {
                            mainClass = clsName;
                        }
                    }
                }
            }
        }

        if (javaFiles.isEmpty()) {
            String code = req.code() != null ? req.code() : "";
            if (code.isBlank()) {
                throw new BadRequestException("No Java code provided to run.");
            }
            String clsName = extractClassName(code);
            if (clsName == null) {
                clsName = "ExerciseSolution";
                code = "public class " + clsName + " {\n    public static void main(String[] args) {\n"
                        + code + "\n    }\n}\n";
            }
            Path single = tempDir.resolve(clsName + ".java");
            Files.writeString(single, code, StandardCharsets.UTF_8);
            javaFiles.add(single);
            mainClass = clsName;
        }

        if (mainClass == null) {
            return new RunCodeResponse(false, 1, "java", "",
                    "No `public static void main(String[] args)` method found in any Java file.",
                    elapsedMs(startNs));
        }

        // Compile all .java files
        List<String> compileCmd = new ArrayList<>();
        compileCmd.add("javac");
        compileCmd.add("-d");
        compileCmd.add(tempDir.toString());
        for (Path jf : javaFiles) {
            compileCmd.add(jf.toString());
        }
        ExecOutput compileOut = executeProcess(compileCmd, tempDir);
        if (compileOut.timedOut) {
            return new RunCodeResponse(false, -1, "java", compileOut.stdout,
                    "Compilation timed out after " + TIMEOUT_SECONDS + " seconds.", elapsedMs(startNs));
        }
        if (compileOut.exitCode != 0) {
            return new RunCodeResponse(false, compileOut.exitCode, "java", compileOut.stdout,
                    compileOut.stderr, elapsedMs(startNs));
        }

        // Run main class
        ExecOutput runOut = executeProcess(List.of("java", "-cp", tempDir.toString(), mainClass), tempDir);
        if (runOut.timedOut) {
            return new RunCodeResponse(false, -1, "java", runOut.stdout,
                    "Execution timed out after " + TIMEOUT_SECONDS + " seconds (check for infinite loops).", elapsedMs(startNs));
        }
        return new RunCodeResponse(runOut.exitCode == 0, runOut.exitCode, "java",
                runOut.stdout, runOut.stderr, elapsedMs(startNs));
    }

    private RunCodeResponse runPython(Path tempDir, RunCodeRequest req, long startNs) throws Exception {
        Path entryPath = writeWorkspaceFiles(tempDir, req, ".py", "main.py");
        if (entryPath == null) {
            throw new BadRequestException("No Python code provided to run.");
        }
        ExecOutput runOut = executeProcess(List.of("python", entryPath.toString()), tempDir);
        if (runOut.timedOut) {
            return new RunCodeResponse(false, -1, "python", runOut.stdout,
                    "Execution timed out after " + TIMEOUT_SECONDS + " seconds (check for infinite loops).", elapsedMs(startNs));
        }
        return new RunCodeResponse(runOut.exitCode == 0, runOut.exitCode, "python",
                runOut.stdout, runOut.stderr, elapsedMs(startNs));
    }

    private RunCodeResponse runJavaScript(Path tempDir, RunCodeRequest req, long startNs) throws Exception {
        Path entryPath = writeWorkspaceFiles(tempDir, req, ".js", "main.js");
        if (entryPath == null) {
            throw new BadRequestException("No JavaScript code provided to run.");
        }
        ExecOutput runOut = executeProcess(List.of("node", entryPath.toString()), tempDir);
        if (runOut.timedOut) {
            return new RunCodeResponse(false, -1, "javascript", runOut.stdout,
                    "Execution timed out after " + TIMEOUT_SECONDS + " seconds (check for infinite loops).", elapsedMs(startNs));
        }
        return new RunCodeResponse(runOut.exitCode == 0, runOut.exitCode, "javascript",
                runOut.stdout, runOut.stderr, elapsedMs(startNs));
    }

    private Path writeWorkspaceFiles(Path tempDir, RunCodeRequest req, String ext, String defaultFile) throws IOException {
        Path entryPath = null;
        if (req.files() != null && !req.files().isEmpty()) {
            for (WorkspaceFileInput f : req.files()) {
                if (f == null || !"file".equalsIgnoreCase(f.type()) || f.path() == null) continue;
                String rel = sanitizeRelPath(f.path());
                Path target = tempDir.resolve(rel).normalize();
                if (!target.startsWith(tempDir)) continue;
                Files.createDirectories(target.getParent());
                Files.writeString(target, f.content() != null ? f.content() : "", StandardCharsets.UTF_8);

                if (req.entryFile() != null && sanitizeRelPath(req.entryFile()).equals(rel) && rel.toLowerCase(Locale.ROOT).endsWith(ext)) {
                    entryPath = target;
                } else if (entryPath == null && rel.toLowerCase(Locale.ROOT).endsWith(ext)) {
                    entryPath = target;
                }
            }
        }
        if (entryPath == null && req.code() != null && !req.code().isBlank()) {
            entryPath = tempDir.resolve(defaultFile);
            Files.writeString(entryPath, req.code(), StandardCharsets.UTF_8);
        }
        return entryPath;
    }

    private ExecOutput executeProcess(List<String> command, Path workDir) throws IOException, InterruptedException {
        ProcessBuilder pb = new ProcessBuilder(command);
        pb.directory(workDir.toFile());
        Process proc = pb.start();

        ByteArrayOutputStream outBuf = new ByteArrayOutputStream();
        ByteArrayOutputStream errBuf = new ByteArrayOutputStream();

        Thread outReader = new Thread(() -> copyLimited(proc.getInputStream(), outBuf));
        Thread errReader = new Thread(() -> copyLimited(proc.getErrorStream(), errBuf));
        outReader.start();
        errReader.start();

        boolean finished = proc.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        if (!finished) {
            proc.destroyForcibly();
        }
        outReader.join(1000);
        errReader.join(1000);

        String stdout = outBuf.toString(StandardCharsets.UTF_8);
        String stderr = errBuf.toString(StandardCharsets.UTF_8);
        return new ExecOutput(finished ? proc.exitValue() : -1, !finished, stdout, stderr);
    }

    private void copyLimited(InputStream in, ByteArrayOutputStream out) {
        byte[] buf = new byte[1024];
        try {
            int n;
            while ((n = in.read(buf)) != -1) {
                if (out.size() < MAX_OUTPUT_CHARS) {
                    int allowed = Math.min(n, MAX_OUTPUT_CHARS - out.size());
                    out.write(buf, 0, allowed);
                }
            }
        } catch (IOException ignored) {
        }
    }

    private String detectLanguage(String explicit, String entryFile, String code) {
        if (explicit != null && !explicit.isBlank()) {
            String l = explicit.trim().toLowerCase(Locale.ROOT);
            if (l.startsWith("py")) return "python";
            if (l.startsWith("js") || l.contains("javascript") || l.startsWith("node")) return "javascript";
            if (l.startsWith("java")) return "java";
        }
        if (entryFile != null && !entryFile.isBlank()) {
            String f = entryFile.trim().toLowerCase(Locale.ROOT);
            if (f.endsWith(".py")) return "python";
            if (f.endsWith(".js") || f.endsWith(".mjs")) return "javascript";
            if (f.endsWith(".java")) return "java";
        }
        String c = code != null ? code : "";
        if (c.contains("def ") && c.contains("print(")) return "python";
        if (c.contains("console.log(") || c.contains("function ")) return "javascript";
        return "java";
    }

    private String extractClassName(String code) {
        Matcher m1 = JAVA_PUBLIC_CLASS.matcher(code);
        if (m1.find()) return m1.group(1);
        Matcher m2 = JAVA_ANY_CLASS.matcher(code);
        if (m2.find()) return m2.group(1);
        return null;
    }

    private String sanitizeRelPath(String raw) {
        String clean = raw.trim().replace('\\', '/').replaceAll("^/+", "");
        if (clean.contains("..")) {
            throw new BadRequestException("Invalid file path.");
        }
        return clean;
    }

    private long elapsedMs(long startNs) {
        return (System.nanoTime() - startNs) / 1_000_000L;
    }

    private void deleteQuietly(Path dir) {
        if (dir == null || !Files.exists(dir)) return;
        try (var walk = Files.walk(dir)) {
            walk.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {}
            });
        } catch (IOException ignored) {}
    }

    private record ExecOutput(int exitCode, boolean timedOut, String stdout, String stderr) {}
}
