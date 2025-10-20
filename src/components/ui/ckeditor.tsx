'use client'

import { cn } from '@/lib/utils'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import { useEffect, useRef } from 'react'

interface CKEditorComponentProps {
  value?: string
  onChange?: (data: string) => void
  className?: string
  disabled?: boolean
  placeholder?: string
}

export function CKEditorComponent({
  value = '',
  onChange,
  className,
  disabled = false,
  placeholder = 'Start typing...'
}: CKEditorComponentProps) {
  const editorRef = useRef<any>(null)

  // Update editor data when value changes externally
  useEffect(() => {
    // Only update if editor is fully initialized with a valid root
    if (editorRef.current && 
        value !== undefined && 
        editorRef.current.model && 
        editorRef.current.model.document && 
        editorRef.current.model.document.roots) {
      try {
        const currentData = editorRef.current.getData()
        if (currentData !== value) {
          editorRef.current.setData(value)
        }
      } catch (error) {
        // Silently ignore errors - editor may not be fully ready yet
        console.debug('CKEditor not ready for data update:', error)
      }
    }
  }, [value])

  return (
    <div className={cn('ckeditor-container', className)}>
      <CKEditor
        editor={ClassicEditor as any}
        disabled={disabled}
        onReady={(editor: any) => {
          // Store editor reference
          editorRef.current = editor
          
          // Set initial data only if editor is ready and has a root
          if (value && editor.model && editor.model.document && editor.model.document.roots) {
            try {
              editor.setData(value)
            } catch (error) {
              console.error('Error setting initial CKEditor data:', error)
            }
          }
        }}
        config={{
          placeholder,
          toolbar: [
            'heading',
            '|',
            'bold',
            'italic',
            'underline',
            '|',
            'bulletedList',
            'numberedList',
            '|',
            'outdent',
            'indent',
            '|',
            'link',
            'insertImage',
            'blockQuote',
            'insertTable',
            '|',
            'undo',
            'redo'
          ]
        }}
        onChange={(event, editor) => {
          const data = editor.getData()
          onChange?.(data)
        }}
      />
    </div>
  )
}
