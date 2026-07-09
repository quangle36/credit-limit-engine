import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import { AlertCircle, CheckCircle2, Info, Plus, ShieldCheck, Variable } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { editor } from "monaco-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { sortParameterGroups } from "@/lib/parameter-groups";
import { getParameterGroups } from "@/lib/system-input-parameters";
import {
  EXPRESSION_FUNCTIONS,
  getExpressionIdentifiers,
  validateExpression
} from "@/lib/expression-language";
import type { Parameter } from "@/types";

type ExpressionEditorProps = {
  value: string;
  parameters: Parameter[];
  onChange: (value: string) => void;
  ariaLabel: string;
  currentParameterCode?: string;
  height?: number;
  placeholder?: string;
  required?: boolean;
  onValidationChange?: (isValid: boolean | null) => void;
};

export const EXPRESSION_LANGUAGE_ID = "cle-expression";
let languageConfigured = false;

export function configureExpressionLanguage(monaco: Monaco) {
  if (languageConfigured) return;
  languageConfigured = true;
  monaco.languages.register({ id: EXPRESSION_LANGUAGE_ID });
  monaco.languages.setLanguageConfiguration(EXPRESSION_LANGUAGE_ID, {
    brackets: [["(", ")"]],
    autoClosingPairs: [
      { open: "(", close: ")" },
      { open: "'", close: "'" },
      { open: '"', close: '"' }
    ],
    surroundingPairs: [
      { open: "(", close: ")" },
      { open: "'", close: "'" },
      { open: '"', close: '"' }
    ]
  });
  monaco.languages.setMonarchTokensProvider(EXPRESSION_LANGUAGE_ID, {
    ignoreCase: true,
    keywords: ["if", "then", "else", "and", "or", "not", "in", "is", "null", "true", "false"],
    functions: EXPRESSION_FUNCTIONS.map((item) => item.name),
    tokenizer: {
      root: [
        [/@[a-zA-Z_][\w.]*/, "variable.predefined"],
        [/[a-zA-Z_][\w.]*(?=\s*\()/, { cases: { "@functions": "type.identifier", "@default": "identifier" } }],
        [/[a-zA-Z_][\w.]*/, { cases: { "@keywords": "keyword", "@default": "variable" } }],
        [/\d+(?:\.\d+)?/, "number"],
        [/'(?:[^'\\]|\\.)*'/, "string"],
        [/"(?:[^"\\]|\\.)*"/, "string"],
        [/[+\-*\/%^=<>!]+/, "operator"],
        [/[(),]/, "delimiter"]
      ]
    }
  });
}

export type ExpressionHighlight = {
  start: number;
  end: number;
  code: string;
  name: string;
  detail?: string;
};

function createHighlightDecorations(model: editor.ITextModel, highlights: ExpressionHighlight[]) {
  return highlights.map((highlight) => {
    const start = model.getPositionAt(highlight.start);
    const end = model.getPositionAt(highlight.end);
    return {
      range: {
        startLineNumber: start.lineNumber,
        startColumn: start.column,
        endLineNumber: end.lineNumber,
        endColumn: end.column
      },
      options: {
        inlineClassName: "active-expression-variable",
        hoverMessage: {
          value: `**@${highlight.code}**\n\n${highlight.name}${
            highlight.detail ? `\n\n---\n\n\`\`\`\n${highlight.detail}\n\`\`\`` : ""
          }`
        }
      }
    };
  });
}

export function ReadOnlyExpressionEditor({
  value,
  ariaLabel,
  highlights = []
}: {
  value: string;
  ariaLabel: string;
  highlights?: ExpressionHighlight[];
}) {
  const readOnlyEditorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<editor.IEditorDecorationsCollection | null>(null);
  const [editorHeight, setEditorHeight] = useState(96);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const model = readOnlyEditorRef.current?.getModel();
      if (!model || !decorationsRef.current) return;

      decorationsRef.current.set(createHighlightDecorations(model, highlights));
    });

    return () => window.cancelAnimationFrame(frame);
  }, [highlights, value]);

  return (
    <div
      className="overflow-hidden rounded-md border border-emerald-200 bg-white"
      style={{ height: editorHeight }}
    >
      <Editor
        height="100%"
        language={EXPRESSION_LANGUAGE_ID}
        value={value}
        beforeMount={configureExpressionLanguage}
        onMount={(editorInstance) => {
          readOnlyEditorRef.current = editorInstance;
          decorationsRef.current = editorInstance.createDecorationsCollection();
          const model = editorInstance.getModel();
          if (model) decorationsRef.current.set(createHighlightDecorations(model, highlights));

          const syncEditorHeight = (contentHeight = editorInstance.getContentHeight()) => {
            setEditorHeight(Math.min(300, Math.max(96, Math.ceil(contentHeight))));
          };
          const contentSizeListener = editorInstance.onDidContentSizeChange((event) => {
            if (event.contentHeightChanged) syncEditorHeight(event.contentHeight);
          });
          const frame = window.requestAnimationFrame(() => syncEditorHeight());

          editorInstance.onDidDispose(() => {
            window.cancelAnimationFrame(frame);
            contentSizeListener.dispose();
          });
        }}
        theme="vs"
        options={{
          ariaLabel,
          readOnly: true,
          domReadOnly: true,
          minimap: { enabled: false },
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          fontSize: 13,
          lineHeight: 21,
          lineNumbers: "on",
          lineNumbersMinChars: 3,
          folding: false,
          glyphMargin: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: "on",
          padding: { top: 10, bottom: 10 },
          overviewRulerBorder: false,
          overviewRulerLanes: 0,
          fixedOverflowWidgets: true,
          hover: { above: false },
          scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
          renderLineHighlight: "none",
          selectionHighlight: false,
          occurrencesHighlight: "off"
        }}
      />
    </div>
  );
}

export function ExpressionEditor({
  value,
  parameters,
  onChange,
  ariaLabel,
  currentParameterCode,
  height = 170,
  placeholder,
  required = false,
  onValidationChange
}: ExpressionEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const [issues, setIssues] = useState<ReturnType<typeof validateExpression>>([]);
  const [hasValidated, setHasValidated] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("");
  const errors = issues.filter((issue) => issue.severity === "error");
  const usedVariableCodes = useMemo(() => getExpressionIdentifiers(value), [value]);
  const availableVariables = useMemo(
    () => parameters.filter((parameter) => parameter.code !== currentParameterCode && parameter.status !== "INACTIVE"),
    [currentParameterCode, parameters]
  );
  const parameterGroups = useMemo(
    () => sortParameterGroups(
      Array.from(new Set(availableVariables.flatMap(getParameterGroups)))
    ),
    [availableVariables]
  );
  const activeGroup = parameterGroups.includes(selectedGroup) ? selectedGroup : parameterGroups[0] ?? "";
  const groupedVariables = useMemo(
    () => availableVariables.filter((parameter) => getParameterGroups(parameter).includes(activeGroup)),
    [activeGroup, availableVariables]
  );

  const applyMarkers = useCallback((nextIssues: ReturnType<typeof validateExpression>) => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    monaco.editor.setModelMarkers(
      model,
      "cle-expression-validation",
      nextIssues.map((issue) => {
        const start = model.getPositionAt(issue.start);
        const end = model.getPositionAt(issue.end);
        return {
          message: issue.message,
          severity: issue.severity === "error" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
          startLineNumber: start.lineNumber,
          startColumn: start.column,
          endLineNumber: end.lineNumber,
          endColumn: Math.max(end.column, start.column + 1)
        };
      })
    );
  }, []);

  useEffect(() => {
    setHasValidated(false);
    setIssues([]);
    applyMarkers([]);
    onValidationChange?.(null);
  }, [parameters, value, applyMarkers, onValidationChange]);

  const handleValidate = () => {
    const nextIssues = required && !value.trim()
      ? [{ message: "Vui lòng nhập biểu thức.", severity: "error" as const, start: 0, end: 0 }]
      : validateExpression(value, parameters);
    const isValid = !nextIssues.some((issue) => issue.severity === "error");
    setIssues(nextIssues);
    setHasValidated(true);
    applyMarkers(nextIssues);
    onValidationChange?.(isValid);
  };

  const handleMount: OnMount = (editorInstance, monaco) => {
    configureExpressionLanguage(monaco);
    editorRef.current = editorInstance;
    monacoRef.current = monaco;
    editorInstance.updateOptions({ ariaLabel });
    applyMarkers([]);

    const completionProvider = monaco.languages.registerCompletionItemProvider(EXPRESSION_LANGUAGE_ID, {
      triggerCharacters: ["@"],
      provideCompletionItems: (model: editor.ITextModel, position: { lineNumber: number; column: number }) => {
        if (model !== editorInstance.getModel()) return { suggestions: [] };
        const word = model.getWordUntilPosition(position);
        const lineBeforeCursor = model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column
        });
        const mention = lineBeforeCursor.match(/@[A-Za-z0-9_]*$/);
        const range = mention
          ? {
              startLineNumber: position.lineNumber,
              startColumn: position.column - mention[0].length,
              endLineNumber: position.lineNumber,
              endColumn: position.column
            }
          : {
              startLineNumber: position.lineNumber,
              startColumn: word.startColumn,
              endLineNumber: position.lineNumber,
              endColumn: word.endColumn
            };

        const parameterSuggestions = parameters
          .filter((parameter) => parameter.code !== currentParameterCode && parameter.status !== "INACTIVE")
          .map((parameter) => ({
            label: `@${parameter.code}`,
            kind: monaco.languages.CompletionItemKind.Variable,
            detail: `${parameter.dataType} · ${parameter.name}`,
            documentation: parameter.description,
            insertText: `@${parameter.code}`,
            range,
            sortText: `0-${parameter.code}`
          }));
        const functionSuggestions = EXPRESSION_FUNCTIONS.map((item) => ({
          label: item.label,
          kind: monaco.languages.CompletionItemKind.Function,
          detail: item.signature,
          documentation: item.description,
          insertText: item.snippet,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
          sortText: `1-${item.name}`
        }));
        const keywordSuggestions = ["AND", "OR", "IN", "NOT IN", "true", "false", "null", "if", "then", "else", "is null", "is not null"]
          .map((keyword) => ({
            label: keyword,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: keyword,
            range,
            sortText: `2-${keyword}`
          }));
        return { suggestions: [...parameterSuggestions, ...functionSuggestions, ...keywordSuggestions] };
      }
    });
    editorInstance.onDidDispose(() => completionProvider.dispose());
  };

  const insertVariable = (code: string) => {
    const editorInstance = editorRef.current;
    const selection = editorInstance?.getSelection();
    if (!editorInstance || !selection) return;
    editorInstance.executeEdits("variable-browser", [{ range: selection, text: `@${code}` }]);
    editorInstance.focus();
  };

  return (
    <div className="overflow-hidden rounded-lg border border-cle-border bg-slate-50">
      <div className="flex items-center justify-start gap-3 border-b border-cle-border bg-white px-3 py-2">
        <div className={cn("flex items-center gap-1.5 text-xs font-semibold", hasValidated ? errors.length ? "text-red-600" : "text-emerald-700" : "text-slate-500")}>
          {hasValidated ? errors.length ? <AlertCircle size={14} /> : <CheckCircle2 size={14} /> : <ShieldCheck size={14} />}
          {hasValidated ? errors.length ? `${errors.length} lỗi cú pháp` : "Biểu thức hợp lệ" : value.trim() ? "Chưa kiểm tra" : required ? "Chưa nhập biểu thức" : "Sẵn sàng"}
        </div>
      </div>

      <div className="relative bg-[#fbfcfe]" style={{ height }}>
        {!value && placeholder && (
          <div className="pointer-events-none absolute left-[58px] top-[13px] z-10 font-mono text-xs text-slate-400">
            {placeholder}
          </div>
        )}
        <Editor
          height="100%"
          language={EXPRESSION_LANGUAGE_ID}
          value={value}
          beforeMount={configureExpressionLanguage}
          onMount={handleMount}
          onChange={(nextValue) => onChange(nextValue ?? "")}
          theme="vs"
          options={{
            minimap: { enabled: false },
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            fontSize: 13,
            lineHeight: 21,
            lineNumbers: "on",
            lineNumbersMinChars: 3,
            folding: false,
            glyphMargin: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            wordWrap: "on",
            padding: { top: 10, bottom: 10 },
            overviewRulerBorder: false,
            overviewRulerLanes: 0,
            scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
            quickSuggestions: { other: true, comments: false, strings: false },
            suggestOnTriggerCharacters: true,
            tabSize: 2
          }}
        />
      </div>

      <div className="space-y-2 border-t border-cle-border bg-white p-2.5">
        <div className="overflow-hidden rounded-md border border-cle-border bg-slate-50/70">
          <div className="flex items-center justify-between gap-3 border-b border-cle-border bg-white px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Variable size={14} className="text-cle-blue" />
              Danh sách biến
              <Badge variant="secondary" className="h-5 rounded px-1.5 text-[10px] font-semibold">
                {availableVariables.length}
              </Badge>
            </div>
            {parameterGroups.length > 0 ? (
              <Select value={activeGroup} onValueChange={setSelectedGroup}>
                <SelectTrigger aria-label="Chọn nhóm parameter" className="h-8 w-48 rounded border-cle-border bg-white text-xs">
                  <SelectValue placeholder="Chọn nhóm" />
                </SelectTrigger>
                <SelectContent>
                  {parameterGroups.map((group) => (
                    <SelectItem key={group} value={group} className="text-xs">
                      {group} ({availableVariables.filter((parameter) => getParameterGroups(parameter).includes(group)).length})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>

          {groupedVariables.length > 0 ? (
            <div className="grid max-h-32 grid-cols-1 gap-1 overflow-y-auto p-1.5 sm:grid-cols-2">
              {groupedVariables.map((parameter) => (
                <Button
                  key={parameter.code}
                  type="button"
                  variant="ghost"
                  className="h-auto min-w-0 justify-start gap-2 rounded px-2 py-1.5 text-left hover:bg-blue-50"
                  onClick={() => insertVariable(parameter.code)}
                  title={`Chèn @${parameter.code}`}
                >
                  <Plus size={13} className="shrink-0 text-cle-blue" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[11px] font-semibold text-cle-blue">@{parameter.code}</span>
                    <span className="block truncate text-[10px] font-normal text-slate-500">{parameter.name}</span>
                  </span>
                  <Badge variant="outline" className="shrink-0 rounded border-slate-200 bg-white px-1.5 text-[9px] font-medium text-slate-500">
                    {parameter.dataType}
                  </Badge>
                </Button>
              ))}
            </div>
          ) : (
            <div className="px-3 py-4 text-center text-xs text-slate-500">Không có parameter khả dụng.</div>
          )}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-start gap-1.5 text-[11px] leading-4 text-slate-500">
              <Info size={13} className="mt-0.5 shrink-0" />
              Chọn biến từ danh sách hoặc gõ <span className="font-mono font-semibold text-cle-blue">@</span> để gợi ý.
            </div>
            <div className="w-full min-w-0 whitespace-normal text-[11px] leading-4 text-slate-500">
              Các biến đang sử dụng:{" "}
              <span className="break-words font-mono font-semibold text-cle-blue [overflow-wrap:anywhere]">
                {usedVariableCodes.length > 0
                  ? usedVariableCodes.map((code) => `@${code}`).join(", ")
                  : "Chưa có"}
              </span>
            </div>
          </div>
          <Button
            type="button"
            onClick={handleValidate}
            className="h-7 shrink-0 rounded bg-cle-blue px-3 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <ShieldCheck size={13} />
            Validate
          </Button>
        </div>
        {hasValidated && issues.length > 0 && (
          <div className="max-h-20 space-y-1 overflow-y-auto rounded border border-slate-200 bg-slate-50 px-2.5 py-2">
            {issues.slice(0, 4).map((issue, index) => (
              <div key={`${issue.start}-${issue.message}-${index}`} className={cn("flex items-start gap-1.5 text-[11px]", issue.severity === "error" ? "text-red-600" : "text-amber-700")}>
                <AlertCircle size={12} className="mt-0.5 shrink-0" /> {issue.message}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
