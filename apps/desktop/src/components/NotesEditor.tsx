import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Button } from "@tarjuman/ui";

type Props = {
  value: string;
  onChange: (md: string) => void;
  onSave: () => void;
  saving?: boolean;
  placeholder?: string;
  labels?: { bold: string; bullets: string; heading: string; save: string; saving: string };
};

const d = { bold: "Bold", bullets: "Bullets", heading: "Heading", save: "Save notes", saving: "Saving..." };

export function NotesEditor({ value, onChange, onSave, saving, placeholder, labels }: Props) {
  const l = labels ?? d;
  const editor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: placeholder || "AI notes will appear here. You can edit them..." })],
    content: value || "",
    editorProps: {
      attributes: { class: "max-w-none min-h-[320px] px-4 py-3 text-sm leading-6 focus:outline-none text-foreground" },
    },
    onUpdate: ({ editor: e }) => onChange(e.getText({ blockSeparator: "\n\n" })),
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getText({ blockSeparator: "\n\n" });
    if ((value || "") !== current) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  return (
    <div className="flex h-full flex-col bg-card text-foreground">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 bg-card">
        <Button size="sm" variant="secondary" onClick={() => editor?.chain().focus().toggleBold().run()}>{l.bold}</Button>
        <Button size="sm" variant="secondary" onClick={() => editor?.chain().focus().toggleBulletList().run()}>{l.bullets}</Button>
        <Button size="sm" variant="secondary" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>{l.heading}</Button>
        <div className="ml-auto" />
        <Button size="sm" onClick={onSave} disabled={!!saving}>{saving ? l.saving : l.save}</Button>
      </div>
      <div className="flex-1 overflow-auto bg-background">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
