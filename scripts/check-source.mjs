// Local build verification without esbuild-WASM or a third-party test framework.
import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const configFile = ts.readConfigFile(join(root, 'tsconfig.app.json'), ts.sys.readFile);
if (configFile.error) { console.error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n')); process.exit(1); }
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, root);
const program = ts.createProgram(parsed.fileNames, { ...parsed.options, noEmit: true });
const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
async function edgeFiles(directory) {
 const entries = await readdir(directory, { withFileTypes: true });
 const groups = await Promise.all(entries.map(entry => entry.isDirectory() ? edgeFiles(join(directory, entry.name)) : entry.name.endsWith('.ts') ? [join(directory, entry.name)] : []));
 return groups.flat();
}
for (const fileName of await edgeFiles(join(root, 'supabase', 'functions'))) {
 const source = await readFile(fileName, 'utf8');
 const result = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }, fileName, reportDiagnostics: true });
 diagnostics.push(...(result.diagnostics || []));
}
const errors = diagnostics.filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
if (errors.length) {
 console.error(ts.formatDiagnosticsWithColorAndContext(errors, { getCurrentDirectory: () => root, getCanonicalFileName: name => name, getNewLine: () => '\n' }));
 process.exitCode = 1;
} else console.log(`Source checks passed for ${parsed.fileNames.length} app files and Edge Function syntax. Provider/browser/build tests remain separate.`);
