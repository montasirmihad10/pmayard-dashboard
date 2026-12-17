import { Editor } from "@tinymce/tinymce-react";
import React, { useEffect, useRef } from "react";

/**
 * Ensures any plain text or unwrapped content has proper paragraph tags,
 * so individual lines/paragraphs can be formatted and aligned independently.
 */
const ensureBlockWrapper = (html) => {
  if (!html) return "<p></p>";
  const str = String(html).trim();
  if (!str.startsWith("<")) {
    return str
      .split(/\n+/)
      .map((line) => `<p>${line}</p>`)
      .join("");
  }
  return str;
};

const CustomEditor = React.forwardRef((props, ref) => {
  const { placeholder, defaultValue = "", init, ...otherProps } = props;
  const editorInstanceRef = useRef(null);

  const assignRef = (editor) => {
    editorInstanceRef.current = editor;
    if (typeof ref === "function") {
      ref(editor);
    } else if (ref && "current" in ref) {
      ref.current = editor;
    }
  };

  // Keep editor HTML in sync when async content arrives after mount.
  useEffect(() => {
    const editor = editorInstanceRef.current;
    if (!editor || defaultValue == null) return;
    const next = ensureBlockWrapper(defaultValue);
    if (editor.getContent() !== next) {
      editor.setContent(next);
    }
  }, [defaultValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      editorInstanceRef.current?.focus?.();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <style>{`.tox-promotion { display: none !important; }`}</style>

      <Editor
        initialValue={ensureBlockWrapper(defaultValue)}
        {...otherProps}
        apiKey="rggny9xpnzfjyuwvyjqnsrikuo609giazat9iygh4rt4uqcg"
        onInit={(_evt, editor) => {
          assignRef(editor);
          if (defaultValue) {
            editor.setContent(ensureBlockWrapper(defaultValue));
          }
        }}
        init={{
          height: 420,
          menubar: true,
          branding: false,
          statusbar: false,
          elementpath: false,
          // Guarantee that every line/paragraph has its own <p> block,
          // so aligning or styling one line never affects the whole body!
          forced_root_block: "p",
          entity_encoding: "raw",
          verify_html: false,
          valid_elements: "*[*]",
          extended_valid_elements: "*[*]",
          content_style: `
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              font-size: 15px;
              line-height: 1.65;
              color: #1f2937;
              padding: 12px;
            }
            p { margin: 0 0 0.85em 0; }
            h1 { font-size: 1.85em; font-weight: 700; margin: 1em 0 0.5em 0; }
            h2 { font-size: 1.5em; font-weight: 600; margin: 1em 0 0.5em 0; }
            h3 { font-size: 1.25em; font-weight: 600; margin: 0.8em 0 0.4em 0; }
            ul { list-style-type: disc; margin-left: 1.5em; margin-bottom: 0.85em; }
            ol { list-style-type: decimal; margin-left: 1.5em; margin-bottom: 0.85em; }
            li { margin-bottom: 0.25em; }
          `,
          // Restrict alignment to block elements only, and attach BOTH style and align attributes
          // so backend sanitizers and websites always preserve text alignment!
          formats: {
            alignleft: {
              selector: "p,h1,h2,h3,h4,h5,h6,td,th,div,ul,ol,li,table",
              styles: { textAlign: "left" },
              attributes: { align: "left" },
              default: true,
            },
            aligncenter: {
              selector: "p,h1,h2,h3,h4,h5,h6,td,th,div,ul,ol,li,table",
              styles: { textAlign: "center" },
              attributes: { align: "center" },
            },
            alignright: {
              selector: "p,h1,h2,h3,h4,h5,h6,td,th,div,ul,ol,li,table",
              styles: { textAlign: "right" },
              attributes: { align: "right" },
            },
            alignjustify: {
              selector: "p,h1,h2,h3,h4,h5,h6,td,th,div,ul,ol,li,table",
              styles: { textAlign: "justify" },
              attributes: { align: "justify" },
            },
            forecolor: {
              inline: "font",
              attributes: { color: "%value" },
              styles: { color: "%value" },
              remove_similar: true,
            },
            hilitecolor: {
              inline: "span",
              styles: { backgroundColor: "%value" },
              remove_similar: true,
            },
          },
          color_map: [
            "#BFEDD2", "Light Green",
            "#FBEEB8", "Light Yellow",
            "#F8CAC6", "Light Red",
            "#ECCAFA", "Light Purple",
            "#C2E0F4", "Light Blue",
            "#2DC26B", "Green",
            "#F1C40F", "Yellow",
            "#E03E2D", "Red",
            "#B96AD9", "Purple",
            "#3598DB", "Blue",
            "#169179", "Dark Turquoise",
            "#E67E23", "Orange",
            "#BA372A", "Dark Red",
            "#843FA1", "Dark Purple",
            "#236FA1", "Dark Blue",
            "#000000", "Black",
            "#FFFFFF", "White",
          ],
          plugins: [
            "advlist",
            "autolink",
            "lists",
            "link",
            "image",
            "charmap",
            "preview",
            "anchor",
            "searchreplace",
            "visualblocks",
            "code",
            "fullscreen",
            "insertdatetime",
            "media",
            "table",
            "help",
            "wordcount",
          ],
          resize: true,
          toolbar:
            "bold italic underline forecolor | alignleft aligncenter " +
            "alignright alignjustify | bullist numlist outdent indent | " +
            "link | removeformat | code | help",
          placeholder: placeholder || "Start typing your content...",
          ...init,
        }}
      />
    </>
  );
});

CustomEditor.displayName = "CustomEditor";

export default CustomEditor;
