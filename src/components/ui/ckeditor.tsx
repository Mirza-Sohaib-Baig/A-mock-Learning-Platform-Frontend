'use client'

import { cn } from '@/lib/utils'
import { useEffect, useRef, useState } from 'react'

interface CKEditorComponentProps {
  value?: string
  onChange?: (data: string) => void
  className?: string
  disabled?: boolean
  placeholder?: string
}

// Base64 upload adapter for images
class Base64UploadAdapter {
  loader: any
  reader: FileReader

  constructor(loader: any) {
    this.loader = loader
    this.reader = new FileReader()
  }

  upload() {
    return this.loader.file.then(
      (file: File) =>
        new Promise((resolve, reject) => {
          this.reader.onload = () => {
            // Return the base64 data URL directly
            const base64 = this.reader.result as string
            resolve({ default: base64 })
          }
          this.reader.onerror = () => {
            reject(new Error('Failed to read file'))
          }
          this.reader.onabort = () => {
            reject(new Error('File reading aborted'))
          }
          this.reader.readAsDataURL(file)
        })
    )
  }

  abort() {
    if (this.reader) {
      this.reader.abort()
    }
  }
}

function Base64UploadAdapterPlugin(editor: any) {
  // Check if FileRepository plugin exists
  const fileRepository = editor.plugins.get('FileRepository')
  if (fileRepository) {
    fileRepository.createUploadAdapter = (loader: any) => {
      return new Base64UploadAdapter(loader)
    }
  }
}

export function CKEditorComponent({
  value = '',
  onChange,
  className,
  disabled = false,
  placeholder = 'Start typing...'
}: CKEditorComponentProps) {
  const editorRef = useRef<any>(null)
  const [CKEditor, setCKEditor] = useState<any>(null)
  const [ClassicEditor, setClassicEditor] = useState<any>(null)
  const [isClient, setIsClient] = useState(false)

  // Dynamically load CKEditor only on client side
  useEffect(() => {
    setIsClient(true)
    const loadCKEditor = async () => {
      try {
        const [ckeditorModule, classicEditorModule] = await Promise.all([
          import('@ckeditor/ckeditor5-react'),
          import('@ckeditor/ckeditor5-build-classic')
        ])
        setCKEditor(() => ckeditorModule.CKEditor)
        setClassicEditor(() => classicEditorModule.default)
      } catch (error) {
        console.error('Failed to load CKEditor:', error)
      }
    }
    loadCKEditor()
  }, [])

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

  // Don't render until we're on the client and CKEditor is loaded
  if (!isClient || !CKEditor || !ClassicEditor) {
    return (
      <div className={cn('ckeditor-container', className)}>
        <div className="h-64 flex items-center justify-center text-gray-400">
          Loading editor...
        </div>
      </div>
    )
  }

  return (
    <div className={cn('ckeditor-container', className)}>
      <CKEditor
        editor={ClassicEditor}
        disabled={disabled}
        onReady={(editor: any) => {
          // Store editor reference
          editorRef.current = editor
          
          // Add base64 upload adapter for images
          try {
            Base64UploadAdapterPlugin(editor)
          } catch (error) {
            console.warn('Could not set up base64 upload adapter:', error)
          }
          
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
            'uploadImage',
            'blockQuote',
            'insertTable',
            '|',
            'undo',
            'redo'
          ],
          heading: {
            options: [
              { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
              { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
              { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
              { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
              { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' }
            ]
          },
          image: {
            toolbar: [
              'imageStyle:inline',
              'imageStyle:block',
              'imageStyle:side',
              '|',
              'toggleImageCaption',
              'imageTextAlternative',
              '|',
              'linkImage'
            ],
            upload: {
              types: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg']
            }
          },
          link: {
            decorators: {
              openInNewTab: {
                mode: 'manual',
                label: 'Open in a new tab',
                attributes: {
                  target: '_blank',
                  rel: 'noopener noreferrer'
                }
              }
            }
          },
          table: {
            contentToolbar: [
              'tableColumn',
              'tableRow',
              'mergeTableCells',
              'tableCellProperties',
              'tableProperties'
            ]
          },
          list: {
            properties: {
              styles: true,
              startIndex: true,
              reversed: true
            }
          }
        }}
        onChange={(event, editor) => {
          const data = editor.getData()
          onChange?.(data)
        }}
      />
    </div>
  )
}
